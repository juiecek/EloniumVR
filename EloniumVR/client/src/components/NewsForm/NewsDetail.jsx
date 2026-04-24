import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './NewsDetail.css';

const NewsDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchNewsItem = async () => {
            try {
                // Используем эндпоинт api/news/{id}, который мы создали в контроллере ранее
                const res = await axios.get(`http://localhost:5261/api/news/${id}`);
                setItem(res.data);
            } catch (err) {
                console.error("Ошибка загрузки новости:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchNewsItem();
    }, [id]);

    if (loading) return <div className="loader">Загрузка...</div>;
    if (!item) return <div className="error">Новость не найдена</div>;

    return (
        <div className="news-detail-page">
            <div className="news-detail-container">
                <button onClick={() => navigate(-1)} className="back-btn">← Назад к новостям</button>

                <div className="news-detail-header">
                    <span className="detail-date">
                        {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                    </span>
                    <h1>{item.title}</h1>
                </div>

                <div className="news-detail-image">
                    <img src={`http://localhost:5261${item.imagePath}`} alt={item.title} />
                </div>

                <div className="news-detail-content">
                    {/* Разбиваем текст на абзацы по символу переноса строки */}
                    {item.content.split('\n').map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NewsDetail;