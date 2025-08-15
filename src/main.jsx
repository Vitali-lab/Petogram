import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { registerSW } from  'virtual:pwa-register'
import { BrowserRouter,Routes, Route } from 'react-router-dom'
import { Feed } from './pages/Feed/Feed.jsx'
import { Compose } from './pages/Compose/Compose.jsx'
import { requestNotificationPermission } from './utils/notifications.js'
import { SinglePost } from './pages/SinglePost/SinglePost.jsx'
import { UserProfile } from './pages/UserProfile/UserProfile.jsx'


requestNotificationPermission()

registerSW({
  immediate: true,
  onNeedRefresh(){
 console.log('Доступно обновление');
 
  },
  onOfflineReady (){
 console.log('Готово к офлайну');
  }
})



createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <App/>
    <Routes>
       <Route path='/' element = {<Feed />}/>
       <Route path='/compose' element = {<Compose/>}/>
       <Route path='/post/:id' element = {<SinglePost/>}/>
       <Route path='/user/:username' element = {<UserProfile/>}/>
    </Routes>
    </BrowserRouter>
  </StrictMode>,
)
