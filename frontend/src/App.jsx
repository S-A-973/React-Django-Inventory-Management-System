import './App.css'
import {BrowserRouter, Route, Routes} from 'react-router-dom'
import Login from './LoginAndRegistration/Login'
import SignUp from './LoginAndRegistration/SignUp'
import AddProduct from './AddProduct/AddProduct'
import ViewProducts from './ViewProducts/ViewProducts'
import PointOfSale from './POS/PointOfSale'
import Base from './Base/Base'
import Checkout from './Checkout/Checkout'
import EditProduct from './EditProduct/EditProduct'

function App() {
 

  return (
    <>
    <BrowserRouter>
      <Routes>
        {/* These dont access the navbars or footer */}
          
            <Route path='/' element={<Login/>}/>
            {/* <Route path='/login' element={<Login/>}/> */}
            <Route path='/signup' element={<SignUp/>}/>
        {/* these get access to the navbars and footer */}
        <Route element={<Base/>}>
          <Route path='/viewproducts' element={<ViewProducts/>}/>
          <Route path='/addproduct' element={<AddProduct/>}/>
          <Route path='/viewproducts' element={<ViewProducts/>}/>
          <Route path='/pos' element={<PointOfSale/>}/>
          <Route path='/checkout' element={<Checkout/>}/>
          <Route path='/editproduct/:id' element={<EditProduct/>}/>

        </Route>
        
        

      </Routes>
    </BrowserRouter>
    </>
  )
}

export default App
