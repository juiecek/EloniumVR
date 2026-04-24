import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import './AdminPanel.css';

const ServicesManager = () => {
    const [services, setServices] = useState([]);

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            const res = await axios.get('http://localhost:5261/api/services');
            setServices(res.data);
        } catch (err) { console.error("Ошибка загрузки услуг:", err); }
    };

    // Единая функция для отправки данных (и для POST, и для PUT)
    const sendServiceRequest = async (id, values, method) => {
        const formData = new FormData();

        // Упаковываем данные в JSON строку, как требует контроллер [FromForm] string serviceJson
        formData.append("serviceJson", JSON.stringify({
            id: id || 0,
            name: values.name,
            description: values.description,
            priceWeekday: values.priceWeekday,
            priceWeekend: values.priceWeekend,
            features: values.features
        }));

        // Добавляем файл, если он был выбран
        if (values.file) {
            formData.append("imageFile", values.file);
        }

        const url = id ? `http://localhost:5261/api/services/${id}` : `http://localhost:5261/api/services`;

        return await axios({
            method: method,
            url: url,
            data: formData,
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    };

    const getServiceFormHtml = (service = {}) => `
        <div style="text-align: left; width: 80%; margin: 0 auto;">
            <label style="color: #ffcc00; font-size: 0.8rem;">НАЗВАНИЕ УСЛУГИ:</label>
            <input id="swal-name" class="swal2-input" value="${service.name || ''}" style="width:100%; margin: 5px 0 15px 0;">
            
            <label style="color: #ffcc00; font-size: 0.8rem;">ОПИСАНИЕ:</label>
            <textarea id="swal-desc" class="swal2-textarea" style="width:100%; height: 60px; margin: 5px 0 15px 0;">${service.description || ''}</textarea>
            
            <label style="color: #ffcc00; font-size: 0.8rem;">ЦЕНА В БУДНИ / ВЫХОДНЫЕ (BYN):</label>
            <div style="display:flex; gap: 10px;">
                <input id="swal-price-w" type="number" class="swal2-input" value="${service.priceWeekday || 0}" style="width:50%;">
                <input id="swal-price-we" type="number" class="swal2-input" value="${service.priceWeekend || 0}" style="width:50%;">
            </div>
            
            <label style="color: #ffcc00; font-size: 0.8rem; display:block; margin-top:10px;">ФОТО УСЛУГИ:</label>
            <input type="file" id="swal-file" accept="image/*" style="margin-bottom: 15px; font-size: 0.8rem; color: #ccc;">

            <label style="color: #ffcc00; font-size: 0.8rem;">ХАРАКТЕРИСТИКИ (с новой строки):</label>
            <textarea id="swal-features" class="swal2-textarea" style="width:100%; height: 80px; margin: 5px 0;">${service.features?.map(f => f.text).join('\n') || ''}</textarea>
        </div>
    `;

    const handleAdd = async () => {
        const { value: formValues } = await Swal.fire({
            title: 'Новая услуга',
            html: getServiceFormHtml(),
            showCancelButton: true,
            preConfirm: () => {
                const name = document.getElementById('swal-name').value;
                if (!name) return Swal.showValidationMessage('Название обязательно!');
                return {
                    name,
                    description: document.getElementById('swal-desc').value,
                    priceWeekday: parseFloat(document.getElementById('swal-price-w').value) || 0,
                    priceWeekend: parseFloat(document.getElementById('swal-price-we').value) || 0,
                    file: document.getElementById('swal-file').files[0],
                    features: document.getElementById('swal-features').value
                        .split('\n').filter(t => t.trim() !== '').map(t => ({ text: t.trim() }))
                };
            }
        });

        if (formValues) {
            try {
                // ИСПОЛЬЗУЕМ НАШУ ФУНКЦИЮ sendServiceRequest
                await sendServiceRequest(null, formValues, 'POST');
                Swal.fire('Создано!', 'Услуга добавлена.', 'success');
                fetchServices();
            } catch (err) {
                console.error(err);
                Swal.fire('Ошибка', 'Не удалось создать услугу.', 'error');
            }
        }
    };

    const handleEdit = async (service) => {
        const { value: formValues } = await Swal.fire({
            title: 'Редактировать',
            html: getServiceFormHtml(service),
            showCancelButton: true,
            preConfirm: () => {
                return {
                    name: document.getElementById('swal-name').value,
                    description: document.getElementById('swal-desc').value,
                    priceWeekday: parseFloat(document.getElementById('swal-price-w').value),
                    priceWeekend: parseFloat(document.getElementById('swal-price-we').value),
                    file: document.getElementById('swal-file').files[0],
                    features: document.getElementById('swal-features').value
                        .split('\n').filter(t => t.trim() !== '').map(t => ({ text: t.trim() }))
                };
            }
        });

        if (formValues) {
            try {
                // ИСПОЛЬЗУЕМ НАШУ ФУНКЦИЮ sendServiceRequest
                await sendServiceRequest(service.id, formValues, 'PUT');
                Swal.fire('Обновлено!', 'Данные изменены.', 'success');
                fetchServices();
            } catch (err) {
                console.error(err);
                Swal.fire('Ошибка', 'Не удалось обновить.', 'error');
            }
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Удалить?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff4444'
        });

        if (result.isConfirmed) {
            try {
                await axios.delete(`http://localhost:5261/api/services/${id}`);
                fetchServices();
            } catch (err) { Swal.fire('Ошибка', 'Не удалось удалить.', 'error'); }
        }
    };

    return (
        <div className="services-manager">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 className="gold">Услуги и цены</h2>
                <button onClick={handleAdd} className="btn-add">+ Добавить позицию</button>
            </div>
            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Фото</th>
                        <th>Услуга</th>
                        <th>Будни</th>
                        <th>Выходные</th>
                        <th>Особенности</th>
                        <th>Действия</th>
                    </tr>
                </thead>
                <tbody>
                    {services.map(s => (
                        <tr key={s.id}>
                            <td>
                                {s.imagePath ? (
                                    <img src={`http://localhost:5261${s.imagePath}`} alt="" style={{ width: '80px', borderRadius: '4px', border: '1px solid #444' }} />
                                ) : (
                                    <div style={{ width: '80px', height: '50px', background: '#222', borderRadius: '4px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666' }}>НЕТ ФОТО</div>
                                )}
                            </td>
                            <td>
                                <strong>{s.name}</strong>
                                <p className="comment">{s.description?.substring(0, 50)}...</p>
                            </td>
                            <td className="gold">{s.priceWeekday} BYN</td>
                            <td className="gold">{s.priceWeekend} BYN</td>
                            <td>
                                {s.features.map((f, i) => (
                                    <div key={i} style={{ fontSize: '0.7rem' }}>• {f.text}</div>
                                ))}
                            </td>
                            <td>
                                <button onClick={() => handleEdit(s)} className="btn-edit">Редактировать</button>
                                <button onClick={() => handleDelete(s.id)} className="btn-delete">Удалить</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ServicesManager;