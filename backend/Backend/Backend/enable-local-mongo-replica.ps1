# Run from an Administrator PowerShell session.
$ErrorActionPreference = 'Stop'
$identity = [Security.Principal.WindowsIdentity]::GetCurrent()
$principal = [Security.Principal.WindowsPrincipal]::new($identity)
if (!$principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw 'Open PowerShell as Administrator and run this script again.'
}

$config = 'C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg'
$backup = "$config.before-wscube-replicaset"
$original = [IO.File]::ReadAllText($config)
if ($original -notmatch '(?m)^\s*bindIp:[ \t]*127\.0\.0\.1[ \t]*$' -or
    $original -notmatch '(?m)^\s*port:[ \t]*27017[ \t]*$') {
    throw 'Expected the local MongoDB service on 127.0.0.1:27017.'
}

Push-Location -LiteralPath $PSScriptRoot
try {
    if ($original -notmatch '(?m)^replication:') {
        if (Test-Path -LiteralPath $backup) { throw "Backup already exists at $backup" }
        node -e "require('mongoose')"
        if ($LASTEXITCODE -ne 0) { throw 'Install the backend dependencies first.' }
        Copy-Item -LiteralPath $config -Destination $backup
        try {
            [IO.File]::WriteAllText($config, $original.TrimEnd() + "`r`n`r`nreplication:`r`n  replSetName: wscubeLocal`r`n")
            Restart-Service -Name MongoDB
        } catch {
            Copy-Item -LiteralPath $backup -Destination $config -Force
            Start-Service -Name MongoDB
            throw
        }
    } elseif ($original -notmatch '(?m)^  replSetName:[ \t]*wscubeLocal[ \t]*$') {
        throw 'MongoDB already has a different replication configuration.'
    }

    @'
const { MongoClient } = require('mongoose').mongo;
const client = new MongoClient('mongodb://127.0.0.1:27017/?directConnection=true', {
    serverSelectionTimeoutMS: 5000,
});

async function initialize() {
    try {
        await client.connect();
        const admin = client.db('admin');
        try {
            await admin.command({ replSetGetStatus: 1 });
        } catch (error) {
            if (error.codeName !== 'NotYetInitialized') throw error;
            await admin.command({
                replSetInitiate: {
                    _id: 'wscubeLocal',
                    members: [{ _id: 0, host: '127.0.0.1:27017' }],
                },
            });
        }
        for (let attempt = 0; attempt < 30; attempt++) {
            const status = await admin.command({ hello: 1 });
            if (status.setName === 'wscubeLocal' && status.isWritablePrimary) {
                console.log('MongoDB replica set is ready.');
                return;
            }
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        throw new Error('MongoDB did not elect a writable primary within 30 seconds.');
    } finally {
        await client.close();
    }
}

initialize().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
});
'@ | node
    if ($LASTEXITCODE -ne 0) { throw 'Replica set verification failed.' }
} finally {
    Pop-Location
}
