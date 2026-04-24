import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './GameDetail.css';
import { getFileUrl } from '../../config';

const GameDetail = ({ onBookClick }) => {
    const { id } = useParams(); // Достаем ID из URL
    const navigate = useNavigate();
    const [game, setGame] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGame = async () => {
            try {
                const response = await fetch(`http://localhost:5261/api/games/${id}`);
                const data = await response.json();
                setGame(data);
                setLoading(false);
            } catch (error) {
                console.error("Ошибка загрузки игры:", error);
                setLoading(false);
            }
        };
        fetchGame();
        window.scrollTo(0, 0);
    }, [id]);

    if (loading) return <div className="loading-state">Загрузка информации об игре...</div>;
    if (!game) return <div className="loading-state">Игра не найдена.</div>;

    return (
        <div className="game-detail-page">
            <div className="content-wrapper">
                {/* Кнопка назад */}
                <button className="back-btn" onClick={() => navigate(-1)}>
                     НАЗАД К КАТАЛОГУ
                </button>

                <div className="game-detail-grid">
                    {/* Левая часть: Изображение */}
                    <div className="game-visuals">
                        <img src={getFileUrl(game.imagePath)} alt={game.title} />
                    </div>

                    {/* Правая часть: Инфо */}
                    <div className="game-full-info">
                        <h1 className="game-title-large">{game.title}</h1>

                        <div className="game-meta-row">
                            <span className="meta-item">
                                <strong>Игроки:</strong> {game.minPlayers} — {game.maxPlayers} чел
                            </span>
                            <span className="meta-item">
                                <strong>Жанры:</strong> {game.gameGenres.map(gg => gg.genre.name).join(', ')}
                            </span>
                        </div>

                        <div className="game-platforms">
                            {game.gamePlatforms.map(gp => (
                                <span key={gp.platformId} className="platform-badge">
                                    {gp.platform.name}
                                </span>
                            ))}
                        </div>

                        <div className="description-section">
                            <h3>ОПИСАНИЕ</h3>
                            <p>{game.description}</p> {/* Тут полное описание */}
                        </div>

                        <button className="yellow-game-btn detail-game-btn" onClick={onBookClick}>
                            ЗАБРОНИРОВАТЬ 
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GameDetail;