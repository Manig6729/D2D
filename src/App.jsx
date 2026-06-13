import { BrowserRouter, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './index.css';
import { LangProvider } from './i18n/LangContext';
import Navbar         from './Navbar/Navbar';
import Home           from './Home/Home';
import PlantingSeason from './PlantingSeason/PlantingSeason';
import Chat           from './Chat/Chat';
import Profile        from './Profile/Profile';
import Login          from './Login/Login';
import Signup         from './Signup/Signup';
import Dealer         from './Dealer/Dealer';
import FertilizerShop from './fertilizer/FertilizerShop';
import Products       from './Products/Products';

const App = () => (
  <LangProvider>
    <BrowserRouter> 
      <Navbar />
      <div className="page-wrapper"> 
        <Routes>
          <Route path="/"               element={<Home />} />
          <Route path="/PlantingSeason" element={<PlantingSeason />} />
          <Route path="/Fertilizer"     element={<FertilizerShop />} />
          <Route path="/Chat"           element={<Chat />} />
          <Route path="/Profile"        element={<Profile />} />
          <Route path="/Login"          element={<Login />} />
          <Route path="/Signup"         element={<Signup />} />
          <Route path="/Dealer"         element={<Dealer />} />
          <Route path="/Products"       element={<Products />} />
        </Routes>
      </div>
    </BrowserRouter>
  </LangProvider>
);

export default App;