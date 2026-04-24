import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import './Contacts.css';
import { getFileUrl } from '../../config';

const Contacts = () => {
    const [formData, setFormData] = useState({
        subject: '',
        name: '',
        email: '',
        phone: '',
        message: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Замени эти строки на свои данные из EmailJS
        const serviceID = 'service_jpufqdi';
        const templateID = 'template_k9jfc9m';
        const publicKey = 'OPqlgrPsLZG1xwlum';

        emailjs.send(serviceID, templateID, formData, publicKey)
            .then((response) => {
                console.log('SUCCESS!', response.status, response.text);
                alert("Спасибо! Ваше сообщение успешно отправлено.");
                // Очищаем форму после отправки
                setFormData({ subject: '', name: '', email: '', phone: '', message: '' });
                e.target.reset();
            })
            .catch((err) => {
                console.error('FAILED...', err);
                alert("Произошла ошибка при отправке. Попробуйте еще раз.");
            });
    };
    return (
        <div className="contacts-page">
            <div className="content-wrapper">
                <h1 className="events-title">КОНТАКТЫ<span></span></h1>

                <div className="contacts-grid">
                    {/* Левая колонка: Информация */}
                    <div className="contacts-info">
                        <div className="info-section">
                            <h2 className="yellow-text">Добро пожаловать в Elonium!</h2>
                            <p>Мы всегда рады общению с нашими клиентами и гостями. Если у вас есть какие-либо вопросы или предложения, пожалуйста, не стесняйтесь связаться с нами.</p>
                        </div>

                        <div className="info-details">
                            <div className="detail-item">
                                <strong>📍 Мы в г. Минске:</strong>
                                <p>220004, г.Минск, ул.Тимирязева 10-209</p>
                            </div>
                            <div className="detail-item">
                                <strong>⏰ Время работы:</strong>
                                <p>10:00 — 23:00 (без выходных)<br />
                                    <span className="highlight-text">Предварительная запись обязательна.</span></p>
                            </div>
                            <div className="detail-item">
                                <strong>📞 Телефон:</strong>
                                <p><a href="tel:+375256275250">+375 (25) 627-52-50</a></p>
                            </div>
                            <div className="detail-item">
                                <strong>✉️ Email:</strong>
                                <p><a href="mailto:info@elonium.by">info@elonium.by</a></p>
                            </div>
                        </div>

                        <div className="social-links-section">
                            <h3>МЫ В СОЦСЕТЯХ</h3>
                            <p>Следите за акциями и новостями:</p>
                            <div className="social-grid">
                                <a href="https://www.instagram.com/elonium.by/" target="_blank" rel="noreferrer">Instagram</a>
                                <a href="https://t.me/eloniumby" target="_blank" rel="noreferrer">Telegram</a>
                                <a href="https://vk.com/elonium" target="_blank" rel="noreferrer">ВКонтакте</a>
                                <a href="https://www.facebook.com/Elonium/" target="_blank" rel="noreferrer">Facebook</a>
                                <a href="https://www.youtube.com/channel/UCZlxR_6W5WUfipYr_2xNFrQ" target="_blank" rel="noreferrer">YouTube</a>
                                <a href="https://vm.tiktok.com/ZM2CHsnfu/" target="_blank" rel="noreferrer">TikTok</a>
                            </div>
                        </div>
                    </div>

                    {/* Правая колонка: Форма */}
                    <div className="contacts-form-container">
                        <div className="form-card">
                            <h2>Напишите нам</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <input type="text" name="subject" placeholder="Тема письма" onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <input type="text" name="name" placeholder="Ваше имя" onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <input type="email" name="email" placeholder="Ваш E-mail" onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <input type="tel" name="phone" placeholder="Ваш номер телефона" onChange={handleChange} required />
                                </div>
                                <div className="form-group">
                                    <textarea name="message" placeholder="Введите ваше сообщение" rows="5" onChange={handleChange} required></textarea>
                                </div>
                                <button type="submit" className="yellow-btn">ОТПРАВИТЬ</button>
                            </form>
                        </div>
                    </div>
                  
                </div>
                <div className="map-section">
                    <h2 className="map-title">КАК НАС НАЙТИ<span></span></h2>
                    <div className="map-container">
                        <iframe
                            src="https://yandex.by/map-widget/v1/?ll=27.524513%2C53.913539&mode=search&oid=179335925000&ol=biz&sctx=ZAAAAAgBEAAaKAoSCXmu78NBjjtAES%2F6CtKM80pAEhIJATRKl%2F4l1j8RcVmFzQAXwD8iBgABAgMEBSgKOABAnQFIAWI6cmVhcnI9c2NoZW1lX0xvY2FsL0dlb3VwcGVyL0FkdmVydHMvQ3VzdG9tTWF4YWR2L0VuYWJsZWQ9MWI6cmVhcnI9c2NoZW1lX0xvY2FsL0dlb3VwcGVyL0FkdmVydHMvQ3VzdG9tTWF4YWR2L01heGFkdj0xNWJEcmVhcnI9c2NoZW1lX0xvY2FsL0dlb3VwcGVyL0FkdmVydHMvQ3VzdG9tTWF4YWR2L1JlZ2lvbklkcz1bMSwxMDE3NF1iQHJlYXJyPXNjaGVtZV9Mb2NhbC9HZW91cHBlci9BZHZlcnRzL01heGFkdlRvcE1peC9NYXhhZHZGb3JNaXg9MTBqAnVhnQHNzMw9oAEAqAEAvQEq8hhrwgEGiJqEipwFggIO0K3Qu9C%2B0L3QuNGD0LyKAgCSAgCaAgxkZXNrdG9wLW1hcHM%3D&sll=27.524513%2C53.913539&sspn=0.021629%2C0.007854&text=%D0%AD%D0%BB%D0%BE%D0%BD%D0%B8%D1%83%D0%BC&z=16" 

                            width="100%"
                            height="450"
                            frameBorder="0"
                            allowFullScreen={true}
                            title="Elonium VR Club - Тимирязева 10"
                        ></iframe>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contacts;