import React from 'react';
import { Link } from 'react-router-dom';
import "../App.css"; // Путь к общим стилям
import { getFileUrl } from '../config';

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-container">
                {/* Колонка 1: Реквизиты (Слева) */}
                <div className="footer-section requisites">
                    <Link to="/" className="footer-logo">
                        <img src={getFileUrl('Logo.png')} alt="Elonium" className="logo-image" />
                    </Link>
                    <h3>РЕКВИЗИТЫ</h3>
                    <div className="requisites-text">
                        <p>ЧУП "ЭЛОНИУМ ПЛЕЙ" УНП 193677091</p>
                        <p>РБ, 220004, Г. МИНСК, УЛ. ТИМИРЯЗЕВА 10-209</p>
                        <p>СВИДЕТЕЛЬСТВО ГОСУДАРСТВЕННОЙ РЕГИСТРАЦИИ №193677091</p>
                        <p>ОТ 10.03.2023 МИНСКИЙ ОБЛИСПОЛКОМ</p>
                        <p>Минский районный исполнительный комитет</p>
                        <p>р/с BY20ALFA30122D16910010270000</p>
                        <p>в ЗАО «АЛЬФА – БАНК»</p>
                        <p>УНП 101541947</p>
                        <p>г.Минск, 220004,</p>
                        <p>ул.Тимирязева 10-209</p>
                        <p>код банка: ALFABY2X</p>
                        <p>ТЕЛ: +375 (25) 627-52-50</p>
                        <p>EMAIL: info@elonium.by</p>
                    </div>
                    <div className="yandex-rating">
                        <img src={getFileUrl('rating.jpg')} alt="Рейтинг 4.9" />
                    </div>
                </div>

                {/* Колонка 2: Полезные ссылки (Справа) */}
                <div className="footer-section">
                    <h4>ПОЛЕЗНЫЕ ССЫЛКИ</h4>
                    <ul>
                        <li><Link to="/about">О нас</Link></li>
                        <li><Link to="/arena">Арена</Link></li>
                        <li><Link to="/contacts">Контакты</Link></li>
                        <li><Link to="/offer">Договор оферты</Link></li>
                    </ul>
                </div>

                {/* Колонка 3: Информация (Справа) */}
                <div className="footer-section">
                    <h4>ИНФОРМАЦИЯ</h4>
                    <ul>
                        <li><Link to="/faq">FAQ</Link></li>
                        <li><Link to="/news">Новости Elonium</Link></li>
                        <li><Link to="/prices">Цены</Link></li>
                        <li><Link to="/games">Игры VR</Link></li>
                    </ul>
                </div>
            </div>

            <div className="footer-bottom">
                <p>© {new Date().getFullYear()} ЧУП "ЭЛОНИУМ ПЛЕЙ". ВСЕ ПРАВА ЗАЩИЩЕНЫ.</p>
            </div>
        </footer>
    );
};

export default Footer;