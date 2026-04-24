import React, { useState } from 'react';
import './Gallery.css';
import { getFileUrl } from '../../config';

const Gallery = () => {
    const [selectedImg, setSelectedImg] = useState(null);

    const galleryData = [
        { id: 1, src: '/gallery/gallery-1.jpg' },
        { id: 2, src: '/gallery/gallery-3.jpg' },
        { id: 3, src: '/gallery/gallery-4.jpg' },
        { id: 4, src: '/gallery/gallery-5.jpg' },
        { id: 5, src: '/gallery/gallery-6.jpg' },
        { id: 6, src: '/gallery/gallery-7.jpg' },
        { id: 7, src: '/gallery/gallery-8.jpg' },
        { id: 8, src: '/gallery/gallery-2.png' },
    ];

    // Данные для Instagram (замени ссылки на свои)
    const instagramData = [
        { id: 1, src: '/instagram/inst-1.jpg', url: 'https://www.instagram.com/p/C_SlbcsILbQ/' },
        { id: 2, src: '/instagram/inst-2.jpg', url: 'https://www.instagram.com/p/C_JQxk6o8qS/?img_index=1' },
        { id: 3, src: '/instagram/inst-3.jpg', url: 'https://www.instagram.com/p/C9pW-oDKkGT/' },
        { id: 4, src: '/instagram/inst-4.jpg', url: 'https://www.instagram.com/p/C79QTz0I7EG/' },
        { id: 5, src: '/instagram/inst-5.jpg', url: 'https://www.instagram.com/p/C7OflqLobuc/?img_index=1' },
        { id: 6, src: '/instagram/inst-6.jpg', url: 'https://www.instagram.com/p/C4s2gGbIqc5/?img_index=1' },
        { id: 7, src: '/instagram/inst-7.jpg', url: 'https://www.instagram.com/p/C3KVmd1oaHC/' },
        { id: 8, src: '/instagram/inst-8.jpg', url: 'https://www.instagram.com/p/C27B55GIWsq/' },
        { id: 9, src: '/instagram/inst-9.jpg', url: 'https://www.instagram.com/p/C2t70cDIlv-/' },
        { id: 10, src: '/instagram/inst-10.jpg', url: 'https://www.instagram.com/p/CyDg9FXoijQ/' },
        { id: 11, src: '/instagram/inst-11.jpg', url: 'https://www.instagram.com/p/Cx2qMooo5-x/?img_index=1' },
        { id: 12, src: '/instagram/inst-12.jpg', url: 'https://www.instagram.com/p/CxdLd3Wo4on/' },
        { id: 13, src: '/instagram/inst-13.jpg', url: 'https://www.instagram.com/p/CxpfzdBI4CX/' },
        { id: 14, src: '/instagram/inst-14.jpg', url: 'https://www.instagram.com/p/CwcgQ1ToRUO/' },
        { id: 15, src: '/instagram/inst-15.jpg', url: 'https://www.instagram.com/p/CwSEvqko3XE/?img_index=1' },
        { id: 16, src: '/instagram/inst-16.jpg', url: 'https://www.instagram.com/p/CwIjpM1oupM/' },
        { id: 17, src: '/instagram/inst-17.jpg', url: 'https://www.instagram.com/p/CwAdBf9oqvE/' },
        { id: 18, src: '/instagram/inst-18.jpg', url: 'https://www.instagram.com/p/Cv47QmgIobu/' },

    ];


    return (
        <section className="gallery-section">
            <div className="container">
                <div className="gallery-header">
                    <h1 className="page-title">ГАЛЕРЕЯ</h1>
                </div>

                <div className="gallery-layout">
                    {/* ЛЕВАЯ КОЛОНКА С РЕКВИЗИТАМИ */}
                    <aside className="gallery-sidebar">
                        <div className="info-card">
                            <h3>РЕКВИЗИТЫ</h3>
                            <p>ЧУП “Элониум плей” УНП 193677091</p>
                            <p>РБ, 220004, г.Минск, ул.Тимирязева 10-209</p>
                            <p>Свидетельство государственной регистрации №193677091 от 10.03.2023</p>
                            <p>Минский облисполком, Минский районный исполнительный комитет</p>
                        </div>

                        <div className="info-card">
                            <p>р/с BY20ALFA30122D16910010270000</p>
                            <p>в ЗАО «АЛЬФА – БАНК»</p>
                            <p>УНП 101541947</p>
                            <p>г.Минск, 220004, ул.Тимирязева 10-209</p>
                            <p>Код банка: ALFABY2X</p>
                        </div>

                        <div className="info-card contacts-card">
                            <p>Запись по тел.: <strong>+375 (25) 627-52-50</strong></p>
                            <p>Email: <strong>info@elonium.by</strong></p>
                            <div className="yandex-rating">
                                <img src={getFileUrl('rating.jpg')} alt="Рейтинг 4.9" />
                            </div>
                        </div>
                    </aside>

                    {/* ПРАВАЯ КОЛОНКА С ГАЛЕРЕЕЙ */}
                    <div className="gallery-grid">
                        {galleryData.map((item) => (
                            <div key={item.id} className="gallery-item" onClick={() => setSelectedImg(item.src)}>
                                <img src={getFileUrl(item.src)} alt="Elonium" />
                            </div>
                        ))}
                    </div>
                </div>

                {/* БЛОК INSTAGRAM ВНИЗУ */}
                <div className="instagram-section">
                    <div className="instagram-title-block">
                        <h2>МЫ В INSTAGRAM</h2>
                        <a href="https://instagram.com/elonium.by" target="_blank" rel="noreferrer" className="insta-link">
                            @elonium.by
                        </a>
                    </div>

                    <div className="instagram-feed">
                        {instagramData.map((post) => (
                            <a key={post.id} href={post.url} target="_blank" rel="noreferrer" className="insta-post">
                                <img src={getFileUrl(post.src)} alt="Instagram post" />
                                <div className="insta-hover">
                                    <span>СМОТРЕТЬ</span>
                                </div>
                            </a>
                        ))}
                    </div>
                </div>
            </div>

            {/* МОДАЛЬНОЕ ОКНО */}
            {selectedImg && (
                <div className="modal-backdrop" onClick={() => setSelectedImg(null)}>
                    <img src={getFileUrl(selectedImg)} className="modal-content" alt="Full view" />
                    <span className="modal-close">&times;</span>
                </div>
            )}
        </section>
    );
};

export default Gallery;