import React, { useState } from 'react';
import Swal from 'sweetalert2';
import './AdminLogin.css';

const AdminLogin = ({ onAuthSuccess }) => {
    const [pwd, setPwd] = useState('');

    const checkPassword = (e) => {
        e.preventDefault();
        // ВАЖНО: В продакшене лучше проверять пароль через API запрос к серверу!
        if (pwd === 'ТвойСложныйПароль2026') {
            localStorage.setItem('adminToken', 'super_secret_elonium_key_2026');
            onAuthSuccess();
        } else {
            Swal.fire('Ошибка', 'Доступ запрещен', 'error');
        }
    };

    return (
        <div className="login-wrapper">
            <form onSubmit={checkPassword} className="login-form">
                <h2>ELONIUM ACCESS</h2>
                <input type="password" onChange={(e) => setPwd(e.target.value)} />
                <button type="submit">ВОЙТИ</button>
            </form>
        </div>
    );
};
export default AdminLogin;