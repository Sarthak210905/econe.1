import Navbar from './Navbar';
import Footer from './Footer';
import AlertToast from '../common/AlertToast';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
      <AlertToast />
    </div>
  );
};

export default Layout;


