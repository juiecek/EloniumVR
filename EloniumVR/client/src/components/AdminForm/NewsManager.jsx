import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import './AdminPanel.css';

const NewsManager = () => {
    const [news, setNews] = useState([]);

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            const res = await axios.get('http://localhost:5261/api/news');
            setNews(res.data);
        } catch (err) { console.error("Ошибка загрузки новостей:", err); }
    };

    const sendNewsRequest = async (id, values, method) => {
        const formData = new FormData();
        formData.append("newsJson", JSON.stringify({
            id: id || 0,
            title: values.title,
            content: values.content
        }));

        if (values.file) {
            formData.append("imageFile", values.file);
        }

        const url = id ? `http://localhost:5261/api/news/${id}` : `http://localhost:5261/api/news`;
        return await axios({
            method: method,
            url: url,
            data: formData,
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    };

    const getNewsFormHtml = (item = {}) => `
        <div style="text-align: left; width: 85%; margin: 0 auto;">
            <label style="color: #ffcc00; font-size: 0.8rem;">ЗАГОЛОВОК:</label>
            <input id="swal-title" class="swal2-input" value="${item.title || ''}" style="width:100%; margin: 5px 0 15px 0;">
            
            <label style="color: #ffcc00; font-size: 0.8rem;">ТЕКСТ НОВОСТИ:</label>
            <textarea id="swal-content" class="swal2-textarea" style="width:100%; height: 150px; margin: 5px 0 15px 0;">${item.content || ''}</textarea>
            
            <label style="color: #ffcc00; font-size: 0.8rem; display:block;">ОБЛОЖКА:</label>
            <input type="file" id="swal-file" accept="image/*" style="margin-top: 5px; color: #ccc; font-size: 0.8rem;">
        </div>
    `;

    const handleAdd = async () => {
        const { value: formValues } = await Swal.fire({
            title: 'Создать новость',
            html: getNewsFormHtml(),
            showCancelButton: true,
            confirmButtonText: 'Опубликовать',
            preConfirm: () => {
                const title = document.getElementById('swal-title').value;
                if (!title) return Swal.showValidationMessage('Введите заголовок!');
                return {
                    title,
                    content: document.getElementById('swal-content').value,
                    file: document.getElementById('swal-file').files[0]
                };
            }
        });

        if (formValues) {
            try {
                await sendNewsRequest(null, formValues, 'POST');
                Swal.fire('Готово!', 'Новость опубликована.', 'success');
                fetchNews();
            } catch (err) { Swal.fire('Ошибка', 'Не удалось сохранить.', 'error'); }
        }
    };

    const handleEdit = async (item) => {
        const { value: formValues } = await Swal.fire({
            title: 'Редактировать новость',
            html: getNewsFormHtml(item),
            showCancelButton: true,
            preConfirm: () => ({
                title: document.getElementById('swal-title').value,
                content: document.getElementById('swal-content').value,
                file: document.getElementById('swal-file').files[0]
            })
        });

        if (formValues) {
            try {
                await sendNewsRequest(item.id, formValues, 'PUT');
                fetchNews();
            } catch (err) { Swal.fire('Ошибка', 'Не удалось обновить.', 'error'); }
        }
    };

    const handleDelete = async (id) => {
        const res = await Swal.fire({ title: 'Удалить новость?', icon: 'warning', showCancelButton: true });
        if (res.isConfirmed) {
            await axios.delete(`http://localhost:5261/api/news/${id}`);
            fetchNews();
        }
    };

    return (
        <div className="news-manager">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 className="gold">Новости клуба</h2>
                <button onClick={handleAdd} className="btn-add">+ Написать новость</button>
            </div>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Превью</th>
                        <th>Заголовок / Дата</th>
                        <th>Текст</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    {news.map(n => (
                        <tr key={n.id}>
                            <td>
                                {n.imagePath && <img src={`http://localhost:5261${n.imagePath}`} alt="" style={{ width: '100px', borderRadius: '4px' }} />}
                            </td>
                            <td>
                                <strong>{n.title}</strong>
                                <div style={{ fontSize: '0.7rem', color: '#888' }}>{new Date(n.createdAt).toLocaleDateString()}</div>
                            </td>
                            <td style={{ maxWidth: '300px' }}>
                                <div className="comment" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {n.content}
                                </div>
                            </td>
                            <td>
                                <button onClick={() => handleEdit(n)} className="btn-edit">Редактировать</button>
                                <button onClick={() => handleDelete(n.id)} className="btn-delete">Удалить</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default NewsManager;