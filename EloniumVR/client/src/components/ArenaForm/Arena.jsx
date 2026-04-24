import React from 'react';
import './Arena.css';
import { getFileUrl } from '../../config';

const Arena = ({ onBookClick }) => {
    return (
        <div className="arena-page">
            {/* Hero Section */}
            <section className="arena-hero">
                <div className="container">
                    <h1 className="page-title">АРЕНА</h1>
                    <p className="hero-subtitle">
                        Многоцелевая арена «Elonium»: от эксклюзивных игр VR до PS5 в приватной комнате
                    </p>
                </div>
            </section>
            <section className="arena-gallery-section">
                <div className="arena-grid">
                    <div className="arena-item"><img src={getFileUrl('arena/arena-1.jpg')} alt="Arena view 1" /></div>
                    <div className="arena-item"><img src={getFileUrl('arena/arena-2.jpg')} alt="Arena view 2" /></div>
                    <div className="arena-item"><img src={getFileUrl('arena/arena-3.jpg')} alt="Arena view 3" /></div>
                    <div className="arena-item"><img src={getFileUrl('arena/arena-4.jpg')} alt="Arena view 4" /></div>
                </div>
            </section>
            <div className="container arena-container">
                {/* Секция с описанием и призывом */}
                <section className="arena-intro">
                    <div className="arena-main-content">
                        <h2>Испытай новое приключение на нашей VR-арене!</h2>
                        <p>
                            Представь: <strong>100 квадратных метров</strong>, где ты можешь свободно перемещаться, а виртуальный мир становится максимально реальным.
                            Здесь всё зависит от тебя — твои действия, твои решения, твоя победа!
                        </p>
                    </div>
                </section>
               
                {/* Сетка преимуществ (Почему стоит попробовать?) */}
                <section className="arena-reasons">
                    <h3 className="section-label">Почему стоит попробовать?</h3>
                    <div className="reasons-grid">
                        <div className="reason-card">
                            <h4>Эксклюзивные игры</h4>
                            <p>Уникальные сюжеты: от кооперативных миссий до битв с зомби. Такого нет больше нигде!</p>
                        </div>
                        <div className="reason-card">
                            <h4>Свобода движения</h4>
                            <p>Никаких проводов или тесных зон. Хочешь бежать или уйти в укрытие? Просто делай это.</p>
                        </div>
                        <div className="reason-card">
                            <h4>Для компаний</h4>
                            <p>Идеальный способ провести вечер с друзьями или устроить незабываемый праздник.</p>
                        </div>
                        <div className="reason-card">
                            <h4>Полное погружение</h4>
                            <p>Реалистичные спецэффекты и звук создают невероятное ощущение присутствия в игре.</p>
                        </div>
                    </div>
                </section>

                {/* Особенности (Список с плашками) */}
                <section className="arena-features">
                    <h3 className="section-label">Особенности площадки</h3>
                    <div className="features-list">
                        <div className="feature-item">
                            <span className="feature-point"></span>
                            <div>
                                <strong>Большая площадь:</strong> 100 м² свободного перемещения.
                            </div>
                        </div>
                        <div className="feature-item">
                            <span className="feature-point"></span>
                            <div>
                                <strong>Лаунж-зона:</strong> Уютное место для отдыха с PS5.
                            </div>
                        </div>
                        <div className="feature-item">
                            <span className="feature-point"></span>
                            <div>
                                <strong>Комната отдыха:</strong> Настольные игры и возможность заказать еду.
                            </div>
                        </div>
                        <div className="feature-item">
                            <span className="feature-point"></span>
                            <div>
                                <strong>Modern Gear:</strong> Топовое оборудование для максимального комфорта.
                            </div>
                        </div>
                    </div>
                </section>

                {/* Блок призыва к действию (как на странице О Нас) */}
                <section className="arena-cta-block">
                    <div className="arena-cta-content">
                        <h3 className="arena-cta-title">Готов к приключениям?</h3>
                        <p className="arena-cta-description">
                            Неважно, играл ты в VR раньше или нет — наша арена подойдёт всем.
                            Забронируй время прямо сейчас и приходи за эмоциями!
                        </p>
                        <button className="arena-cta-button" onClick={onBookClick}>
                            ЗАБРОНИРОВАТЬ
                            <span className="arena-button-arrow"></span>
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Arena;