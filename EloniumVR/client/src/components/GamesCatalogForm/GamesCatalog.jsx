import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './GamesCatalog.css';
import { getFileUrl } from '../../config';

const GamesCatalog = () => {
    const [games, setGames] = useState([]);
    const [filteredGames, setFilteredGames] = useState([]);
    const [loading, setLoading] = useState(true);

    // Состояния для фильтров
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('Все');
    const [selectedPlayers, setSelectedPlayers] = useState('Любое');
    const [currentPage, setCurrentPage] = useState(1);
    const gamesPerPage = 12; // 4 ряда по 3 игры

    useEffect(() => {
        const fetchGames = async () => {
            try {
                const response = await fetch('http://localhost:5261/api/games');
                const data = await response.json();
                setGames(data);
                setFilteredGames(data);
                setLoading(false);
            } catch (error) {
                console.error("Ошибка загрузки игр:", error);
                setLoading(false);
            }
        };
        fetchGames();
        window.scrollTo(0, 0);
    }, []);

    // Логика фильтрации
    useEffect(() => {
        let result = games;

        if (searchTerm) {
            result = result.filter(g => g.title.toLowerCase().includes(searchTerm.toLowerCase()));
        }

        if (selectedGenre !== 'Все') {
            result = result.filter(g => g.gameGenres.some(gg => gg.genre.name === selectedGenre));
        }

        if (selectedPlayers !== 'Любое') {
            const count = parseInt(selectedPlayers);
            result = result.filter(g => count >= g.minPlayers && count <= g.maxPlayers);
        }

        setFilteredGames(result);
        setCurrentPage(1); // Сбрасываем на 1 страницу при фильтрации
    }, [searchTerm, selectedGenre, selectedPlayers, games]);

    // Пагинация
    const indexOfLastGame = currentPage * gamesPerPage;
    const indexOfFirstGame = indexOfLastGame - gamesPerPage;
    const currentGames = filteredGames.slice(indexOfFirstGame, indexOfLastGame);
    const totalPages = Math.ceil(filteredGames.length / gamesPerPage);

    if (loading) return <div className="loading-state">Загрузка каталога...</div>;

    return (
        <div className="catalog-page">
            <header className="content-wrapper">
                <h1 className="events-title">КАТАЛОГ ИГР<span></span></h1>

                {/* Панель фильтров */}
                <div className="filters-container">
                    <input
                        type="text"
                        placeholder="Поиск по названию..."
                        className="search-input"
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <select onChange={(e) => setSelectedGenre(e.target.value)} className="filter-select">
                        <option value="Все">Все жанры</option>
                        <option value="Экшн">Экшн</option>
                        <option value="Хоррор">Хоррор</option>
                        <option value="Приключенческие игры">Приключенческие игры</option>
                        <option value="PVP">PVP</option>
                        <option value="Шутер">Шутер</option>
                        <option value="Квест">Квест</option>
                        <option value="Симулятор">Симулятор</option>
                        <option value="Аркада">Аркада</option>
                        <option value="Файтинг">Файтинг</option>
                    </select>

                    <select onChange={(e) => setSelectedPlayers(e.target.value)} className="filter-select">
                        <option value="Любое">Кол-во игроков</option>
                        <option value="1">1 игрок</option>
                        <option value="2">2 игрока</option>
                        <option value="4">4+ игрока</option>
                    </select>
                </div>
            </header>

            <div className="content-wrapper">
                <div className="games-grid">
                    {currentGames.map(game => (
                        <Link to={`/games/${game.id}`} key={game.id} className="game-card-link">
                            <div className="game-card">
                            <div className="game-image-container">
                                    <img src={getFileUrl(game.imagePath)} alt={game.title} />
                                <div className="game-players-badge">
                                    {game.minPlayers}-{game.maxPlayers} чел
                                </div>
                            </div>
                            <div className="game-info">
                                <h3>{game.title}</h3>
                                <p>{game.shortDescription}</p>
                                <div className="game-tags">
                                    {game.gameGenres.map(gg => (
                                        <span key={gg.genreId} className="genre-tag">{gg.genre.name}</span>
                                    ))}
                                </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Пагинация */}
                {totalPages > 1 && (
                    <div className="pagination">
                        {[...Array(totalPages)].map((_, i) => (
                            <button
                                key={i}
                                className={`page-btn ${currentPage === i + 1 ? 'active' : ''}`}
                                onClick={() => {
                                    setCurrentPage(i + 1);
                                    window.scrollTo(0, 300);
                                }}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default GamesCatalog;