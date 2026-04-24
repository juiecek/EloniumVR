import React, { useEffect } from 'react';
import './Events.css';
import { getFileUrl } from '../../config';

const Events = ({ onBookClick }) => {
    // Автоматический скролл вверх при загрузке
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const images = [
        '/events/event-1.jpg',
        '/events/event-2.jpg',
        '/events/event-3.jpg',
        '/events/event-4.jpg',
        '/events/event-5.jpg',
        '/events/event-6.jpg'
    ];

    const plans = [
        {
            name: "MINIMUM",
            description: "Подходит для группы до 5 человек.",
            features: [
                "До 5 человек одновременно в VR",
                "Популярные игры для знакомства с VR",
                "Лаунж с PlayStation 5",
                "Комната отдыха со столом"
            ],
            priceWeekdays: "400 руб",
            priceWeekend: "500 руб",
            duration: "2 часа",
            extraHour: "Будни: 80р / Выходные: 120р"
        },
        {
            name: "MEDIUM",
            description: "Подходит для группы до 10 человек.",
            features: [
                "3 часа статичного VR (до 4 чел)",
                "1 час игры на VR-арене (до 10 чел)",
                "Лаунж с PlayStation 5",
                "Комната отдыха со столом"
            ],
            priceWeekdays: "630 руб",
            priceWeekend: "780 руб",
            duration: "3 часа",
            extraHour: "Будни: 100р / Выходные: 150р"
        },
        {
            name: "MAXIMUM",
            description: "Подходит для группы до 20 человек.",
            features: [
                "VR-арена до 10 человек",
                "Статичный VR до 4 человек",
                "Более 30 игр + 6 эксклюзивов арены",
                "Лаунж с PlayStation 5",
                "Комната отдыха со столом"
            ],
            priceWeekdays: "780 руб",
            priceWeekend: "920 руб",
            duration: "3 часа",
            extraHour: "Будни: 100р / Выходные: 150р"
        }
    ];

    return (
        <div className="events-page">
            <header className="content-wrapper">
                <h1 className="events-title">МЕРОПРИЯТИЯ<span></span></h1>
                <p className="subtitle">Проведите незабываемый День Рождения в клубе виртуальной реальности!</p>
            </header>

            <div className="content-wrapper">
                <section className="events-intro">
                    <p>Наш клуб — это место, где праздник превращается в настоящее приключение. У нас найдется все, чтобы порадовать как детей, так и взрослых!</p>

                    <div className="features-grid">
                        <div className="feature-card">
                            <h3>VR-Команды</h3>
                            <p>Сражайтесь вместе против монстров или соревнуйтесь друг с другом в миссиях.</p>
                        </div>
                        <div className="feature-card">
                            <h3>Зона 100 м²</h3>
                            <p>Огромная арена для свободного передвижения и активных сражений.</p>
                        </div>
                        <div className="feature-card">
                            <h3>PlayStation 5</h3>
                            <p>Турниры и культовые игры в уютном лаунже для отдыха.</p>
                        </div>
                    </div>
                </section>

                <section className="slider-section">
                    <div className="photo-slider">
                        {images.map((img, index) => (
                            <div key={index} className="slide">
                                <img src={getFileUrl(img)} alt={`Клуб фото ${index + 1}`} />
                            </div>
                        ))}
                    </div>
                </section>

                <section className="promo-banner">
                    <div className="promo-badge">СКИДКА 10%</div>
                    <p className="promo-text">на весь праздник для именинника! Возможность полностью закрытой вечеринки.</p>
                </section>

                <h2 className="tariffs-title">ТАРИФЫ</h2>
                <div className="tariffs-grid">
                    {plans.map((plan, index) => (
                        <div key={index} className="tariff-card">
                            <div className="tariff-header">
                                <h3>{plan.name}</h3>
                                <p>{plan.description}</p>
                            </div>
                            <ul className="tariff-list">
                                {plan.features.map((f, i) => <li key={i}>{f}</li>)}
                            </ul>
                            <div className="tariff-footer">
                                <div className="price-row">
                                    <span>Будни ({plan.duration}):</span>
                                    <strong>{plan.priceWeekdays}</strong>
                                </div>
                                <div className="price-row">
                                    <span>Выходные ({plan.duration}):</span>
                                    <strong>{plan.priceWeekend}</strong>
                                </div>
                                <p className="extra-info">Доп. час: {plan.extraHour}</p>
                                <button className="book-btn-event" onClick={onBookClick}>ЗАБРОНИРОВАТЬ</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Events;