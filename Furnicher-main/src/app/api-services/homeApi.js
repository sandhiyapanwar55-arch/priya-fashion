import axios from "axios"

let apibaseUrl = process.env.NEXT_PUBLIC_API_URL
let productTabs = (options) => {
    try {
        return axios.get(`${apibaseUrl}home/product-tabs`, options)
            .then((res) => res.data)
            .then((finalRes) => finalRes)
    }
    catch (err) {
        return err
    }

}
let Sliderr = () => {
    try {
        return axios.get(`${apibaseUrl}home/slider`)
            .then((res) => res.data)
            .then((finalRes) => finalRes)
    }
    catch (err) {
        return err
    }

}
let review = (options) => {
    try {
        return axios.get(`${apibaseUrl}home/whychooseus`, options)
            .then((res) => res.data)
            .then((finalRes) => finalRes)
    }
    catch (err) {
        return err
    }

}
export { productTabs,Sliderr,review }

