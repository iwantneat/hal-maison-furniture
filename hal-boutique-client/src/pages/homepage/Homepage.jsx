import { useEffect, useState } from 'react';
import Sliders from './Sliders';
import Collections from './Collection';
import HotProducts from './HotProducts';
import NewProductList from './NewProductList';
import News from './News';
import { fetchHomeContent } from '../../services/products.api';
import './homepageStyle/Homepage.scss';

const Homepage = () => {
  const [homeData, setHomeData] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchHomeContent().then((res) => {
      if (res?.status === 200) {
        setHomeData(res.data);
      }
    });
  }, []);

  return (
    <main className="hm-home">
      <Sliders hero={homeData?.hero} />
      <Collections
        categories={homeData?.categories}
        collections={homeData?.collections}
      />
      <HotProducts products={homeData?.featuredProducts} />
      <NewProductList showcaseByRoom={homeData?.showcaseByRoom} />
      <News articles={homeData?.articles} />
    </main>
  );
};

export default Homepage;
