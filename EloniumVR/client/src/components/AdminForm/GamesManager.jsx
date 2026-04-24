import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import './AdminPanel.css';

const GamesManager = () => {
    const [games, setGames] = useState([]);
    const [genres, setGenres] = useState([]);
    const [platforms, setPlatforms] = useState([]);

    useEffect(() => {
        fetchGames();
        fetchGenres();
        fetchPlatforms();
    }, []);

    const fetchGames = async () => {
        try {
            const res = await axios.get('http://localhost:5261/api/games');
            setGames(res.data);
        } catch (err) { console.error("Ошибка загрузки игр:", err); }
    };

    const fetchGenres = async () => {
        try {
            const res = await axios.get('http://localhost:5261/api/genres');
            setGenres(res.data);
        } catch (err) { console.error("Ошибка загрузки жанров:", err); }
    };

    const fetchPlatforms = async () => {
        try {
            const res = await axios.get('http://localhost:5261/api/platforms');
            setPlatforms(res.data);
        } catch (err) { console.error("Ошибка загрузки платформ:", err); }
    };

    // Вспомогательные функции для работы с чекбоксами в Swal
    const generateCheckboxGroup = (items, selectedIds = [], prefix) => {
        return `
        <div class="swal-checkbox-grid">
            ${items.map(item => `
                <div class="swal-checkbox-item">
                    <input type="checkbox" id="${prefix}-${item.id}" value="${item.id}" 
                        ${selectedIds.includes(item.id) ? 'checked' : ''}>
                    <label for="${prefix}-${item.id}">${item.name}</label>
                </div>
            `).join('')}
        </div>`;
    };

    const getSelectedIds = (items, prefix) => {
        return items
            .filter(item => document.getElementById(`${prefix}-${item.id}`)?.checked)
            .map(item => item.id);
    };

    // Универсальная функция отправки данных
    const sendGameRequest = async (id, values, method) => {
        const formData = new FormData();
        formData.append("Title", values.Title);
        formData.append("ShortDescription", values.ShortDescription);
        formData.append("Description", values.Description);
        formData.append("MinPlayers", values.MinPlayers);
        formData.append("MaxPlayers", values.MaxPlayers);

        // Формируем JSON-строки для коллекций (как ждет C# контроллер)
        const genresArray = values.GenreIds.map(gid => ({ GenreId: gid }));
        const platformsArray = values.PlatformIds.map(pid => ({ PlatformId: pid }));

        formData.append("gameGenres", JSON.stringify(genresArray));
        formData.append("gamePlatforms", JSON.stringify(platformsArray));

        if (values.File) {
            formData.append("imageFile", values.File);
        }

        try {
            const url = id
                ? `http://localhost:5261/api/games/${id}`
                : `http://localhost:5261/api/games/upload`;

            await axios({
                method: method,
                url: url,
                data: formData,
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            Swal.fire('Успех!', 'Данные сохранены', 'success');
            fetchGames();
        } catch (err) {
            console.error("Ошибка сохранения:", err.response?.data);
            Swal.fire('Ошибка', 'Не удалось сохранить данные.', 'error');
        }
    };

    const handleAdd = async () => {
        const { value: formValues } = await Swal.fire({
            title: 'Добавить новую игру',
            html: `
               <input id="swal-title" class="swal2-input" placeholder="Название">
<input id="swal-short" class="swal2-input" placeholder="Краткое описание">
<textarea id="swal-desc" class="swal2-textarea" placeholder="Описание" style="width: 80%; height: 80px;"></textarea>
<div style="width: 80%; margin: 0 auto; text-align: left;">
    <label style="display:block; color: #ffcc00; font-size: 0.8rem; margin-top: 10px;">МИН. ИГРОКОВ:</label>
    <input id="swal-min" type="number" class="swal2-input" style="width: 100%; margin: 5px 0;" placeholder="0">

    <label style="display:block; color: #ffcc00; font-size: 0.8rem; margin-top: 10px;">МАКС. ИГРОКОВ:</label>
    <input id="swal-max" type="number" class="swal2-input" style="width: 100%; margin: 5px 0;" placeholder="0">
</div>

<div style="margin-top: 15px; text-align: left; width: 80%; margin: 15px auto;">
    <label style="display:block; color: #ffcc00; font-size: 0.9rem; margin-bottom: 8px; font-weight: bold;">ОБЛОЖКА ИГРЫ:</label>
    <input type="file" id="swal-file" accept="image/*" style="color: #888; font-size: 0.8rem;">
</div>

<p style="margin-top:15px; font-weight:bold; color: #ffcc00;">ЖАНРЫ:</p>
${generateCheckboxGroup(genres, [], 'genre')}
                
                <p style="margin-top:15px; font-weight:bold;">ПЛАТФОРМЫ:</p>
                ${generateCheckboxGroup(platforms, [], 'platform')}
            `,
            preConfirm: () => {
                const title = document.getElementById('swal-title').value;
                if (!title) return Swal.showValidationMessage('Название обязательно!');

                return {
                    Title: title,
                    ShortDescription: document.getElementById('swal-short').value,
                    Description: document.getElementById('swal-desc').value,
                    MinPlayers: parseInt(document.getElementById('swal-min').value) || 0,
                    MaxPlayers: parseInt(document.getElementById('swal-max').value) || 0,
                    File: document.getElementById('swal-file').files[0],
                    GenreIds: getSelectedIds(genres, 'genre'),
                    PlatformIds: getSelectedIds(platforms, 'platform')
                };
            }
        });

        if (formValues) {
            await sendGameRequest(null, formValues, 'POST');
        }
    };

    const handleEdit = async (game) => {
        const selectedGenres = game.gameGenres?.map(gg => gg.genreId) || [];
        const selectedPlatforms = game.gamePlatforms?.map(gp => gp.platformId) || [];

        const { value: formValues } = await Swal.fire({
            title: 'Редактировать игру',
            html: `
              <input id="swal-title" class="swal2-input" value="${game.title}">
<input id="swal-short" class="swal2-input" value="${game.shortDescription || ''}">
<textarea id="swal-desc" class="swal2-textarea" style="width: 80%; height: 80px;">${game.description || ''}</textarea>
<div style="width: 80%; margin: 0 auto; text-align: left;">
    <label style="display:block; color: #ffcc00; font-size: 0.8rem; margin-top: 10px;">МИН. ИГРОКОВ:</label>
    <input id="swal-min" type="number" class="swal2-input" style="width: 100%; margin: 5px 0;" value="${game.minPlayers}">
    
    <label style="display:block; color: #ffcc00; font-size: 0.8rem; margin-top: 10px;">МАКС. ИГРОКОВ:</label>
    <input id="swal-max" type="number" class="swal2-input" style="width: 100%; margin: 5px 0;" value="${game.maxPlayers}">
</div>

<div style="margin-top: 15px; text-align: left; width: 80%; margin: 15px auto;">
    <label style="display:block; color: #ffcc00; font-size: 0.9rem; margin-bottom: 8px; font-weight: bold;">ЗАМЕНИТЬ КАРТИНКУ (ОПЦИОНАЛЬНО):</label>
    <input type="file" id="swal-file" accept="image/*" style="color: #888; font-size: 0.8rem;">
</div>

<p style="margin-top:15px; font-weight:bold; color: #ffcc00;">ЖАНРЫ:</p>
${generateCheckboxGroup(genres, selectedGenres, 'genre')}
                
                <p style="margin-top:15px; font-weight:bold;">ПЛАТФОРМЫ:</p>
                ${generateCheckboxGroup(platforms, selectedPlatforms, 'platform')}
            `,
            preConfirm: () => {
                const title = document.getElementById('swal-title').value;
                if (!title) return Swal.showValidationMessage('Название обязательно!');

                return {
                    Title: title,
                    ShortDescription: document.getElementById('swal-short').value,
                    Description: document.getElementById('swal-desc').value,
                    MinPlayers: parseInt(document.getElementById('swal-min').value) || 0,
                    MaxPlayers: parseInt(document.getElementById('swal-max').value) || 0,
                    File: document.getElementById('swal-file').files[0],
                    GenreIds: getSelectedIds(genres, 'genre'),
                    PlatformIds: getSelectedIds(platforms, 'platform')
                };
            }
        });

        if (formValues) {
            await sendGameRequest(game.id, formValues, 'PUT');
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({ title: 'Удалить игру?', icon: 'warning', showCancelButton: true });
        if (result.isConfirmed) {
            try {
                await axios.delete(`http://localhost:5261/api/games/${id}`);
                fetchGames();
            } catch (err) { Swal.fire('Ошибка', 'Не удалось удалить', 'error'); }
        }
    };

    return (
        <div className="games-manager">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 className="gold" style={{ margin: 0 }}>Игры</h2>
                <button onClick={handleAdd} className="btn-add" style={{ padding: '10px 20px' }}>+ Добавить игру</button>
            </div>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Фото</th><th>Название</th><th>Игроки</th><th>Жанры/Платформы</th><th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    {games.map(game => (
                        <tr key={game.id}>
                            <td>{game.imagePath && <img src={`http://localhost:5261${game.imagePath}`} alt="" style={{ width: '60px' }} />}</td>
                            <td><strong>{game.title}</strong></td>
                            <td>{game.minPlayers}-{game.maxPlayers}</td>
                            <td>
                                <div className="tags-container">
                                    <div className="genres-list">
                                        {game.gameGenres?.map(gg => (
                                            <span key={gg.genreId} className="badge badge-genre">{gg.genre?.name}</span>
                                        ))}
                                    </div>
                                    <div className="platforms-list">
                                        {game.gamePlatforms?.map(gp => (
                                            <span key={gp.platformId} className="badge badge-platform">{gp.platform?.name}</span>
                                        ))}
                                    </div>
                                </div>
                            </td>
                            <td>
                                <button onClick={() => handleEdit(game)} className="btn-edit">Редактировать</button>
                                <button onClick={() => handleDelete(game.id)} className="btn-delete">Удалить</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default GamesManager;