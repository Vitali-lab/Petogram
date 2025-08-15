
import './App.css'
import { Feed } from './pages/Feed/Feed'

function App() {


  return (
    <div style={{fontFamily: 'sistem-ui, sans-serif', padding: 16}}>
     <header style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
      <h1 style={{margin:0}}>
       Petogram
      </h1>
      <button onClick={()=>{window.location.reload()}}>
        Обновить 
      </button>
     </header>
     <main style={{marginTop: 16}}>
      <p>Лента Petogram</p>
     </main>
    </div>
  )
}

export default App
