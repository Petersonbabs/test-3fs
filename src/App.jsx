import CustomerTest from './components/Customer'
import VendorTest from './components/Vendor'
import { loadStripe } from "@stripe/stripe-js"
import { Elements } from '@stripe/react-stripe-js'
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Checkout from './components/Checkout';
import Order from './components/Order';
import TrackOrder from './components/TrackOrder';

const stripePromise = loadStripe("pk_test_51SVRpWKEv9bQg9JEb80JsyxLHIQiETM0135wu3EiCeI8E9ERbv7PZnhwSCvGriC6zaFPRisVMWh6vPRVhEhPNIsV00BloPg5bs");

const App = () => {
  return (
    <div>
      <BrowserRouter>
        <Elements stripe={stripePromise}>
          <Navbar />
          <Routes>
            <Route path='/' element={<CustomerTest />} />
            <Route path='/order' element={<Order />} />
            <Route path='/order/:orderId' element={<TrackOrder />} />
            <Route path='/checkout' element={<Checkout />} />
            <Route path='/vendor-dashboard' element={<VendorTest />} />
          </Routes>


        </Elements>
      </BrowserRouter>
    </div>
  )
}

export default App