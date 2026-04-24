import React from 'react';
import './About.css';
import { getFileUrl } from '../../config';

const About = ({ onBookClick }) => {
    return (
        <div className="about-page">
            <div className="container">
                <h1 className="page-title">О НАС</h1>

                {/* Первый блок: Текст + Картинка */}
                <section className="about-intro">
                    <div className="about-text-side">
                        <p>
                            Добро пожаловать в <strong>Elonium</strong> – самый захватывающий и современный VR-парк в городе Минске.
                            Мы страстно увлечены виртуальной реальностью и стремимся предоставить нашим посетителям неповторимые и захватывающие впечатления.
                            Наши основные развлечения – это VR шлемы Oculus 2 и Playstation 5, а также эксклюзивная игра на 4 человека в жанре шутер.
                        </p>
                        <p>
                            Наши VR-приключения открывают двери в мир фантастических возможностей, где реальность сливается с виртуальным,
                            и вы погружаетесь в захватывающие миры и невероятные приключения. Мы создали уникальное пространство,
                            где люди могут испытать эмоции, которые ранее считались недостижимыми.
                        </p>
                    </div>
                    <div className="about-image-side">
                        <img src={getFileUrl('about-main.jpg')} alt="VR Elonium" className="about-img" />
                    </div>
                </section>

                {/* Второй блок: Текст на всю ширину */}
                <section className="about-full-text">
                    <p>
                        Наш клуб объединяет ценности инноваций, развлечения и взаимодействия. Мы стремимся создать волнующую и дружественную атмосферу,
                        где каждый может раскрыть свой потенциал и увидеть мир совершенно по-новому.
                    </p>
                    <p>
                        Мы предлагаем широкий спектр VR-услуг и активностей, включая захватывающие VR-игры, интенсивные тренировки,
                        увлекательные соревнования и мероприятия для всех возрастов.
                    </p>
                  
                </section>
                <section className="about-cta-block">
                    <div className="cta-content">
                        <h3 className="cta-title">Готовы к погружению?</h3>
                        <p className="cta-description">
                            Присоединяйтесь к нам и испытайте потрясающие эмоции виртуальной реальности.
                            Погрузитесь в новые реальности, расширьте свои границы и откройте для себя бесконечные возможности!
                        </p>
                        <button className="cta-button" onClick={onBookClick}>
                            ЗАБРОНИРОВАТЬ 
                            <span className="button-arrow"></span>
                        </button>
                    </div>
                </section>
                {/* Секция с двумя колонками (Карточки) */}
                <section className="about-grid-section">
                    <div className="about-grid-wrapper">
                        {/* Левая колонка */}
                        <div className="info-card">
                         
                            <h2 className="feature-title">Командный баттл: <span>уникальная игра от Elonium</span></h2>
                            <p>
                                Мы предлагаем мультиплеерную игру собственной разработки на 4 человека.
                                Это уникальное развлечение, которое доступно только в нашем клубе.
                            </p>
                        </div>

                        {/* Правая колонка */}
                        <div className="info-card">
                          
                            <h2 className="feature-title">VR-клуб: <span>профессиональная команда и сервис</span></h2>
                            <p>
                                Мы — профессионалы, готовые предоставить лучший сервис. Наша команда обладает
                                глубокими знаниями в области VR-технологий.
                            </p>
                        </div>
                    </div>

                    {/* Финальный текст (внутри той же секции, но под гридом) */}
                    <div className="about-closing">
                        <p className="closing-text">
                            <strong>Elonium</strong> – это способ отдохнуть от повседневной суеты и окунуться в захватывающие приключения.
                        </p>
                        <div className="brand-footer">Elonium.by</div>
                    </div>
                </section>
            </div> {/* Конец container */}

           
        </div>
    );
};

export default About;