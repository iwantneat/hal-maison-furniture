import ReactDOM from 'react-dom/client';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';

import Header from './components/Header';
import Footer from './components/Footer';

import { GlobalProvider } from './context/globalContext';
import { router } from './utils/Router';
import './assets/g-style/main.scss';

function AppLayout() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <>
      {!isAdminRoute && <Header />}
      <Routes>
        {router.map((value, index) => (
          <Route path={value.path} element={<value.element />} key={index} />
        ))}
      </Routes>
      {!isAdminRoute && <Footer />}
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <GlobalProvider>
      <AppLayout />
    </GlobalProvider>
  </BrowserRouter>
);
