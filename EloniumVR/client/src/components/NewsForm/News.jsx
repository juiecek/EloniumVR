import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './News.css';

const News = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const res = await axios.get('http://localhost:5261/api/news');
                setNews(res.data);
            } catch (err) {
                console.error("Ошибка при загрузке новостей:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchNews();
    }, []);

    const getFileUrl = (path) => path ? `http://localhost:5261${path}` : '/placeholder-news.jpg';

    const truncateText = (text, limit) => {
        if (!text) return "";
        return text.length > limit ? text.substring(0, limit) + "..." : text;
    };

    if (loading) return <div className="loader">Загрузка новостей...</div>;

    return (
        <section className="full-news-section">
            <div className="full-news-container">
                <h2 className="full-news-main-title">НОВОСТИ</h2>

                {news.length > 0 ? (
                    <div className="full-news-grid">
                        {news.map((item) => (
                            <div
                                key={item.id}
                                className="full-news-card"
                                onClick={() => navigate(`/news/${item.id}`)}
                            >
                                <div className="full-news-img-holder">
                                    <img src={getFileUrl(item.imagePath)} alt={item.title} />
                                    <div className="full-news-badge">
                                        {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                                    </div>
                                </div>
                                <div className="full-news-body">
                                    <h3>{item.title}</h3>
                                    <p>{truncateText(item.content, 100)}</p>
                                    <button
                                        className="full-news-link"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate(`/news/${item.id}`);
                                        }}
                                    >
                                        Читать полностью
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ color: '#888' }}>Пока новостей нет, но скоро они появятся!</p>
                )}
            </div>
        </section>
    );
};

export default News;