import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import './AdminPanel.css';
import AdminLogin from '../AdminLoginForm/AdminLogin';
import GamesManager from './GamesManager';
import ServicesManager from './ServicesManager';
import NewsManager from './NewsManager';

// Заглушки для новых модулей (создай их в отдельных файлах)
// import GamesManager from './GamesManager'; 
// import PricesManager from './PricesManager';

const AdminPanel = () => {
    const [activeTab, setActiveTab] = useState('bookings'); // Активная вкладка
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (token === 'super_secret_elonium_key_2026') {
            setIsAuthenticated(true);
        }
        setLoading(false);
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await axios.get('http://localhost:5261/api/bookings');
            setBookings(response.data.sort((a, b) => new Date(b.bookingTime) - new Date(a.bookingTime)));
        } catch (error) { console.error(error); }
    };

    useEffect(() => {
        if (isAuthenticated && activeTab === 'bookings') fetchBookings();
    }, [isAuthenticated, activeTab]);

    if (loading) return <div className="admin-loading">Загрузка...</div>;
    if (!isAuthenticated) return <AdminLogin onAuthSuccess={() => setIsAuthenticated(true)} />;


    const formatDateTime = (dateStr) => {
        if (!dateStr) return "—";

        try {
            // Ожидаемый формат от сервера: "YYYY-MM-DDTHH:mm:ss"
            // Разрезаем строку по символам T, -, :
            const [datePart, timePart] = dateStr.split('T');
            const [year, month, day] = datePart.split('-');
            const [hours, minutes] = timePart.split(':');

            // Собираем строку вручную. Никаких смещений часовых поясов!
            return `${day}.${month}.${year} ${hours}:${minutes}`;
        } catch (e) {
            // Если формат вдруг другой, откатываемся к обычному методу, 
            // но вышеуказанный способ покроет 99% случаев с твоим бэкендом
            const date = new Date(dateStr);
            if (isNaN(date)) return "—";
            const pad = (n) => String(n).padStart(2, '0');
            return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Удалить запись?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ffcc00',
            background: '#141414',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await axios.delete(`http://localhost:5261/api/bookings/${id}`);
                setBookings(bookings.filter(b => b.id !== id));
                Swal.fire('Удалено!', '', 'success');
            } catch (error) {
                Swal.fire('Ошибка', 'Не удалось удалить', 'error');
            }
        }
    };
    return (
        <div className="admin-dashboard">
            <aside className="admin-sidebar">
                <h2>ELONIUM</h2>
                <button className={activeTab === 'bookings' ? 'active' : ''} onClick={() => setActiveTab('bookings')}>Брони</button>
                <button className={activeTab === 'games' ? 'active' : ''} onClick={() => setActiveTab('games')}>Игры</button>
                <button className={activeTab === 'prices' ? 'active' : ''} onClick={() => setActiveTab('prices')}>Цены</button>
                <button className={activeTab === 'news' ? 'active' : ''} onClick={() => setActiveTab('news')}>Новости</button>
                <button className="logout-btn" onClick={() => { localStorage.removeItem('adminToken'); window.location.reload(); }}>Выйти</button>
            </aside>

            <main className="admin-content">
                {activeTab === 'bookings' && (
                    <div className="table-container">
                        <h1>Список бронирований</h1>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Клиент</th>
                                    <th>Телефон / Email</th>
                                    <th>Услуга</th>
                                    <th>Дата и время</th>
                                    <th>Статус</th>
                                    <th>Действия</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map((b) => (
                                    <tr key={b.id}>
                                        <td>{b.clientName}<div className="comment">{b.comment}</div></td>
                                        <td>{b.phoneNumber}<div className="email-sub">{b.email}</div></td>
                                        <td>{b.serviceName}</td>
                                        <td>{formatDateTime(b.bookingTime)}</td>
                                        
                                        <td><span className={`status-badge ${b.status?.toLowerCase()}`}>{b.status || 'New'}</span></td>
                                        <td><button className="btn-delete" onClick={() => handleDelete(b.id)}>Удалить</button></td>
                                    </tr>
                                ))}
                            </tbody>
                    </table>
                    </div>
                )}
                {activeTab === 'games' && <GamesManager />}
                {activeTab === 'prices' && <ServicesManager />}
                {activeTab === 'news' && <NewsManager />}
            </main>
        </div>
    );
};

export default AdminPanel;