
export const StartButtons = () => {

    return (
        <div style={{display:'flex', gap:8}}>
                <a className="btn" href="/login">Войти</a>
                <a className="btn" href="/register">Регистрация</a>
                <button className="btn" onClick={()=>{ clearCurrentUsername(); window.location.href='/login' }}>Выйти</button>
                <button className="btn" onClick={()=>{window.location.reload()}}>
                  Обновить
                </button>
              </div>
    )
}