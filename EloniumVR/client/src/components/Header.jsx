import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { getFileUrl } from '../config';

const Header = ({ onBookClick }) => {
    const [isAboutDropdownOpen, setIsAboutDropdownOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
        setIsAboutDropdownOpen(false);
    };

    return (
        <header className="navbar">
            <div className="logo">
                <Link to="/">
                    <img src={getFileUrl('Logo.png')} alt="Elonium Logo" className="logo-image" />
                </Link>
            </div>

            {/* Десктопное меню */}
            <nav className="desktop-nav">
                <ul className="nav-links">
                    <li
                        className="nav-item-dropdown"
                        onMouseEnter={() => setIsAboutDropdownOpen(true)}
                        onMouseLeave={() => setIsAboutDropdownOpen(false)}
                    >
                        <Link to="/" className="nav-link-with-icon">
                            О НАС <span className={`arrow ${isAboutDropdownOpen ? 'open' : ''}`}></span>
                        </Link>
                        {isAboutDropdownOpen && (
                            <ul className="dropdown-menu">
                                <li><Link to="/about" onClick={closeMobileMenu}>О клубе</Link></li>
                                <li><Link to="/arena" onClick={closeMobileMenu}>Арена</Link></li>
                                <li><Link to="/history" onClick={closeMobileMenu}>Наша история</Link></li>
                                <li><Link to="/gallery" onClick={closeMobileMenu}>Наша галерея</Link></li>
                                <li><Link to="/faq" onClick={closeMobileMenu}>FAQ</Link></li>
                            </ul>
                        )}
                    </li>
                    <li><Link to="/events">МЕРОПРИЯТИЕ</Link></li>
                    <li><Link to="/price">ЦЕНЫ</Link></li>
                    <li><Link to="/games">ИГРЫ</Link></li>
                    <li><Link to="/news">НОВОСТИ</Link></li>
                    <li><Link to="/contacts">КОНТАКТЫ</Link></li>
                </ul>
            </nav>

            <div className="nav-right">
                {/* Социальные иконки — только на десктопе */}
                <div className="social-icons">
                    <a href="https://t.me/eloniumby" target="_blank" rel="noreferrer"><i className="fab fa-telegram"></i></a>
                    <a href="https://www.instagram.com/elonium.by/" target="_blank" rel="noreferrer"><i className="fab fa-instagram"></i></a>
                    <a href="https://vm.tiktok.com/ZM2CHsnfu/" target="_blank" rel="noreferrer"><i className="fab fa-tiktok"></i></a>
                </div>

                {/* Кнопка "ЗАБРОНИРОВАТЬ" — будет скрываться на мобильных */}
                <button
                    className="yellow-btn header-btn desktop-book-btn"
                    onClick={onBookClick}
                >
                    ЗАБРОНИРОВАТЬ
                </button>

                {/* Бургер-меню */}
                <button
                    className={`burger-menu ${isMobileMenuOpen ? 'open' : ''}`}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    aria-label="Открыть меню"
                >
                    <span className="burger-line"></span>
                    <span className="burger-line"></span>
                    <span className="burger-line"></span>
                </button>
            </div>

            {/* Мобильное меню */}
            <nav className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
                <ul className="mobile-nav-links">
                    <li><Link to="/" onClick={closeMobileMenu}>ГЛАВНАЯ</Link></li>
                    <li className="mobile-dropdown">
                        <div
                            className="mobile-dropdown-header"
                            onClick={() => setIsAboutDropdownOpen(!isAboutDropdownOpen)}
                        >
                            О НАС
                            <span className={`arrow ${isAboutDropdownOpen ? 'open' : ''}`}></span>
                        </div>
                        {isAboutDropdownOpen && (
                            <ul className="mobile-dropdown-menu">
                                <li><Link to="/about" onClick={closeMobileMenu}>О клубе</Link></li>
                                <li><Link to="/arena" onClick={closeMobileMenu}>Арена</Link></li>
                                <li><Link to="/history" onClick={closeMobileMenu}>Наша история</Link></li>
                                <li><Link to="/gallery" onClick={closeMobileMenu}>Наша галерея</Link></li>
                                <li><Link to="/faq" onClick={closeMobileMenu}>FAQ</Link></li>
                            </ul>
                        )}
                    </li>
                    <li><Link to="/events" onClick={closeMobileMenu}>МЕРОПРИЯТИЕ</Link></li>
                    <li><Link to="/price" onClick={closeMobileMenu}>ЦЕНЫ</Link></li>
                    <li><Link to="/games" onClick={closeMobileMenu}>ИГРЫ</Link></li>
                    <li><Link to="/news" onClick={closeMobileMenu}>НОВОСТИ</Link></li>
                    <li><Link to="/contacts" onClick={closeMobileMenu}>КОНТАКТЫ</Link></li>
                </ul>

                <div className="mobile-social-icons">
                    <a href="https://t.me/eloniumby" target="_blank" rel="noreferrer"><i className="fab fa-telegram"></i></a>
                    <a href="https://www.instagram.com/elonium.by/" target="_blank" rel="noreferrer"><i className="fab fa-instagram"></i></a>
                    <a href="https://vm.tiktok.com/ZM2CHsnfu/" target="_blank" rel="noreferrer"><i className="fab fa-tiktok"></i></a>
                </div>

                {/* Кнопка бронирования ТОЛЬКО в мобильном меню */}
                <div className="mobile-book-btn">
                    <button className="yellow-btn" onClick={() => {
                        onBookClick();
                        setIsMobileMenuOpen(false);
                    }}>
                        ЗАБРОНИРОВАТЬ
                    </button>
                </div>
            </nav>
        </header>
    );
};

export default Header;