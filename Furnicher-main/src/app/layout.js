import "./globals.css";
import "./saree.css";
import SareeHeader from "./Components/Common/SareeHeader";
import SareeFooter from "./Components/Common/SareeFooter";
import MainLayout from "./MainLayout";

export const metadata = {
  title: "Priya Fashion | Indian Saree Boutique",
  description: "Explore Priya Fashion’s edit of Banarasi, silk, designer and wedding sarees.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body>
        <MainLayout>
          <SareeHeader />
          {children}
          <SareeFooter />
        </MainLayout>
      </body>
    </html>
  );
}
