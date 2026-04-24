import React, { useState, useEffect } from 'react';
import './Price.css';
import { getFileUrl } from '../../config';

const Prices = ({ onBookClick }) => {
    const [services, setServices] = useState([]);
    const [activeTab, setActiveTab] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const response = await fetch('http://localhost:5261/api/services');
                if (!response.ok) throw new Error('Ошибка сети');
                const data = await response.json();
                setServices(data);
                if (data.length > 0) setActiveTab(data[0].id);
                setLoading(false);
            } catch (error) {
                console.error("Ошибка загрузки прайса:", error);
                setLoading(false);
            }
        };
        fetchServices();
        window.scrollTo(0, 0);
    }, []);

    if (loading) return <div className="loading-state">Загрузка прайса...</div>;
    if (services.length === 0) return <div className="loading-state">Услуги не найдены.</div>;

    const current = services.find(s => s.id === activeTab) || services[0];

    return (
        <div className="pr-page-wrapper">
            <div className="content-wrapper">
                <h1 className="events-title">ЦЕНЫ<span></span></h1>

                <div className="pr-tabs-navbar">
                    {services.map((service) => (
                        <button
                            key={service.id}
                            className={`pr-tab-btn ${activeTab === service.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(service.id)}
                        >
                            {service.name}
                        </button>
                    ))}
                </div>

                <div className="pr-display-flex">
                    <div className="pr-info-column">
                        <h2 className="pr-title-main">{current.name}</h2>
                        <p className="pr-description-text">{current.description}</p>

                        <div className="pr-price-stack">
                            <div className="pr-price-item">
                                <div className="pr-card-label">
                                    <h4>Будние дни</h4>
                                    <span>Понедельник — Четверг</span>
                                </div>
                                <span className="pr-price-value">{current.priceWeekday} руб</span>
                            </div>

                            <div className="pr-price-item pr-highlight-card">
                                <div className="pr-card-label">
                                    <h4>Выходные дни</h4>
                                    <span>Пятница — Воскресенье</span>
                                </div>
                                <span className="pr-price-value">{current.priceWeekend} руб</span>
                            </div>
                        </div>

                        {current.features && current.features.length > 0 && (
                            <div className="pr-features-box">
                                <h3>В стоимость входит:</h3>
                                <ul className="pr-features-list">
                                    {current.features.map(f => <li key={f.id}>{f.text}</li>)}
                                </ul>
                            </div>
                        )}
                        <button className="book-btn-event" onClick={onBookClick}>ЗАБРОНИРОВАТЬ</button>
                    </div>

                    <div className="pr-image-column">
                        <img
                            src={getFileUrl(current.imagePath)}
                            alt={current.name}
                            key={current.id}
                            className="pr-fade-in"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Prices;