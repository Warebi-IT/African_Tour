import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Contact from "@/components/Contact";
import Inscription from "@/components/Inscription";

const ContactPage = () => (
  <div className="min-h-screen">
    <Navbar />
    <main>
      <Inscription />
      <Contact />
    </main>
    <Footer />
  </div>
);

export default ContactPage;
