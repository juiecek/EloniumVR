import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2'; // Для красивых уведомлений
import './BookingForm.css';


const BookingForm = ({ isOpen, onClose, services = [] }) => {
    const [step, setStep] = useState(1);
    const [dbServices, setDbServices] = useState([]);
    const [occupiedSlots, setOccupiedSlots] = useState([]);

    const [bookingData, setBookingData] = useState({
        serviceName: '',
        guestCount: 1,
        duration: 1,
        bookingTime: null,
        clientName: '',
        phoneNumber: '',
        email: '',
        comment: '',
        agreedToRules: true,
        useTelegram: false
    });

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [errors, setErrors] = useState({});

    const timeSlots = ["10:00", "10:30", "11:00", '11:30', "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30", "22:00"];
    useEffect(() => {
        if (isOpen) {
            axios.get('http://localhost:5261/api/services')
                .then(res => {
                    setDbServices(res.data);
                })
                .catch(err => console.error("Ошибка загрузки услуг:", err));
        }
    }, [isOpen]);
    // --- ЭФФЕКТ: Загрузка занятых слотов при смене даты ---
    useEffect(() => {
        const loadSlots = async () => {
            if (!isOpen || !selectedDate) return;
            try {
                const year = selectedDate.getFullYear();
                const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
                const day = String(selectedDate.getDate()).padStart(2, '0');
                const dateStr = `${year}-${month}-${day}`;

                const response = await axios.get(`http://localhost:5261/api/bookings/occupied-slots?date=${dateStr}`);
                setOccupiedSlots(response.data);
            } catch (error) {
                console.error("Ошибка при получении слотов:", error);
            }
        };
        loadSlots();
    }, [selectedDate, isOpen]);

    if (!isOpen) return null;

    const updateBooking = (newData) => {
        setBookingData(prev => ({ ...prev, ...newData }));
        // Очищаем ошибку поля при его изменении
        const field = Object.keys(newData)[0];
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
    };
    const validateStep = () => {
        let newErrors = {};
        if (step === 1 && !bookingData.serviceName) newErrors.serviceName = "Выберите услугу";
        if (step === 2 && !bookingData.bookingTime) newErrors.bookingTime = "Выберите время";
        if (step === 3) {
            // Проверка имени
            if (!bookingData.clientName.trim()) {
                newErrors.clientName = "Введите ваше имя";
            }

            // Проверка телефона
            if (bookingData.phoneNumber.length < 17) {
                newErrors.phoneNumber = "Введите корректный номер";
            }

            // Исправленная проверка email (ОБЯЗАТЕЛЬНОЕ ПОЛЕ)
            const emailValue = bookingData.email.trim();
            const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

            if (!emailValue) {
                newErrors.email = "Введите E-mail";
            } else if (!gmailRegex.test(emailValue)) {
                newErrors.email = "Допустима только почта @gmail.com";
            }
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    // --- ФОРМАТИРОВАНИЕ ТЕЛЕФОНА (как в Home) ---
    const handlePhoneChange = (e) => {
        let numbers = e.target.value.replace(/\D/g, '');
        if (!numbers.startsWith('375')) numbers = '375' + numbers;
        numbers = numbers.substring(0, 12);

        let formatted = '+375';
        if (numbers.length > 3) formatted += ' ' + numbers.substring(3, 5);
        if (numbers.length > 5) formatted += ' ' + numbers.substring(5, 8);
        if (numbers.length > 8) formatted += ' ' + numbers.substring(8, 10);
        if (numbers.length > 10) formatted += ' ' + numbers.substring(10, 12);

        updateBooking({ phoneNumber: formatted });
    };

    const handleTimeSelect = (time) => {
        const [hours, minutes] = time.split(':');
        const newDate = new Date(selectedDate);
        newDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        updateBooking({ bookingTime: newDate });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateStep()) return;

        try {
            const bTime = bookingData.bookingTime;
            const pad = (num) => String(num).padStart(2, '0');

            const year = bTime.getFullYear();
            const month = pad(bTime.getMonth() + 1);
            const day = pad(bTime.getDate());
            const hours = pad(bTime.getHours());
            const minutes = pad(bTime.getMinutes());

            // Формат: YYYY-MM-DDTHH:mm:ss
            const localIsoString = `${year}-${month}-${day}T${hours}:${minutes}:00`;

            const finalData = {
                ...bookingData,
                bookingTime: localIsoString, // Теперь сервер получит "15:00", а не "18:00"
                status: "New"
            };
            const response = await axios.post('http://localhost:5261/api/bookings', finalData);

            if (response.status === 200 || response.status === 201) {
                // Если выбран Telegram, показываем специальное окно со ссылкой
                if (bookingData.useTelegram) {
                    await Swal.fire({
                        title: 'ЗАЯВКА ПРИНЯТА!',
                        html: `
                <div style="text-align: center; color: #fff; font-family: 'Exo 2', sans-serif;">
                    <p style="margin-bottom: 20px;">Чтобы мы могли присылать тебе уведомления о статусе брони, подтверди свой номер в боте:</p>
                    
                    <a href="https://t.me/EloniumAdminBot" 
                       target="_blank" 
                       style="display: inline-block; padding: 14px 28px; background: linear-gradient(135deg, #0088cc, #00aaff); color: white; border-radius: 8px; text-decoration: none; font-weight: bold; box-shadow: 0 4px 15px rgba(0, 136, 204, 0.3); transition: transform 0.2s;">
                       <i class="fab fa-telegram-plane"></i> ОТКРЫТЬ ТЕЛЕГРАМ
                    </a>

                    <div style="background: rgba(255, 204, 0, 0.1); border: 1px dashed #ffcc00; border-radius: 8px; padding: 10px; margin-top: 20px;">
                        <p style="font-size: 0.85rem; margin: 0; color: #ffcc00;">
                            ⚠️ В боте нажми <b>"Старт"</b> и кнопку <b>"Подтвердить телефон"</b>
                        </p>
                    </div>
                </div>
            `,
                        icon: 'info',
                        background: '#141414',
                        iconColor: '#ffcc00',
                        confirmButtonText: 'Я ВСЁ СДЕЛАЛ',
                        confirmButtonColor: '#ffcc00',
                        didOpen: () => {
                            const confirmBtn = Swal.getConfirmButton();
                            if (confirmBtn) {
                                confirmBtn.style.color = '#000000'; // Делаем текст на желтой кнопке черным
                            }
                        },
                        customClass: {
                            popup: 'my-swal-popup'
                        }
                    });
                } else {
                    await Swal.fire({
                        title: 'УСПЕШНО!',
                        text: 'Заявка отправлена! Ожидайте звонка или письма.',
                        icon: 'success',
                        background: '#141414',
                        color: '#fff',
                        confirmButtonColor: '#ffcc00',
                        confirmButtonText: 'ОТЛИЧНО',
                        didOpen: () => {
                            const confirmBtn = Swal.getConfirmButton();
                            if (confirmBtn) {
                                confirmBtn.style.color = '#000000'; // Текст черный
                            }
                        }
                    });
                }

                // Сброс формы и закрытие
                onClose();
                setStep(1);
                setErrors({});
                // Сбрасываем данные к начальным значениям (опционально)
                setBookingData({
                    serviceName: '',
                    guestCount: 1,
                    duration: 1,
                    bookingTime: null,
                    clientName: '',
                    phoneNumber: '',
                    email: '',
                    comment: '',
                    agreedToRules: true,
                    useTelegram: false
                });
            }
        } catch (error) {
            Swal.fire('Ошибка', 'Не удалось отправить заявку', 'error');
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>&times;</button>

                <div className="booking-steps-nav">
                    {[1, 2, 3].map(i => (
                        <React.Fragment key={i}>
                            <div className={`step-dot ${step >= i ? 'active' : ''}`}>{i}</div>
                            {i < 3 && <div className="step-line"></div>}
                        </React.Fragment>
                    ))}
                </div>

                <h2 className="modal-title">ЗАБРОНИРОВАТЬ ИГРУ</h2>

                <div className="booking-form-side">
                    {step === 1 && (
                        <div className="booking-step">
                            <span className="step-number">1. УСЛУГА И ВРЕМЯ</span>
                            <div className="input-group">
                                <select
                                    className="booking-select"
                                    value={bookingData.serviceName}
                                    onChange={(e) => {
                                        const selectedService = e.target.value;
                                        // Если выбрано мероприятие, ставим дефолт 2 часа, иначе 1 час
                                        const defaultDuration = selectedService.includes("мероприятие") || selectedService.includes("день рождения") ? 2 : 1;
                                        updateBooking({
                                            serviceName: selectedService,
                                            duration: defaultDuration
                                        });
                                    }}
                                >
                                    <option value="">Выберите услугу</option>
                                    {dbServices.map(s => (
                                        /* Проверь, как называются поля в твоей БД: s.id или s.serviceId? s.name или s.title? */
                                        <option key={s.id} value={s.name}>
                                            {s.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="booking-params">
                                <div className="param-item">
                                    
                                    <div className="counter-box">
                                        <button onClick={() => updateBooking({ guestCount: Math.max(1, bookingData.guestCount - 1) })}>-</button>
                                        <span>Гости: {bookingData.guestCount}</span>
                                        <button onClick={() => updateBooking({ guestCount: bookingData.guestCount + 1 })}>+</button>
                                    </div>
                                </div>
                                <div className="param-item">
                                    <span>Часов:</span>
                                    <div className="duration-btns">
                                        {/* ДИНАМИЧЕСКИЕ КНОПКИ */}
                                        {(bookingData.serviceName.toLowerCase().includes("мероприятие") ||
                                            bookingData.serviceName.toLowerCase().includes("день рождения")
                                            ? [2, 3, 4, 5] // Набор для мероприятий
                                            : [1, 1.5, 2, 2.5] // Набор для обычных игр
                                        ).map(time => (
                                            <button
                                                key={time}
                                                className={bookingData.duration === time ? 'active' : ''}
                                                onClick={() => updateBooking({ duration: time })}
                                            >
                                                {time}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="buttons-footer">
                                <button
                                    className="booking-next-btn"
                                    disabled={!bookingData.serviceName}
                                    onClick={() => setStep(2)}
                                >
                                    ПРОДОЛЖИТЬ
                                </button>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="booking-step step-2">
                            <span className="step-number">2. ДАТА И ВРЕМЯ</span>
                            <input
                                type="date"
                                className="booking-date-input"
                                min={new Date().toISOString().split("T")[0]}
                                value={selectedDate.toISOString().split("T")[0]}
                                onChange={(e) => setSelectedDate(new Date(e.target.value))}
                            />
                            <div className="time-grid">
                                {timeSlots.map(time => {
                                    // 1. Проверяем, занят ли слот (из базы данных)
                                    const isOccupied = occupiedSlots.includes(time);

                                    // 2. Логика "Доступно через 2 часа"
                                    let isPast = false;
                                    const now = new Date();

                                    // Проверяем, совпадает ли выбранная дата с сегодняшней
                                    const isToday = selectedDate.toDateString() === now.toDateString();
                                    if (isToday) {
                                        const [slotHours] = time.split(':').map(Number);
                                        const currentHours = now.getHours();

                                        // Если время слота меньше, чем (сейчас + 2 часа), то блокируем его
                                        if (slotHours < currentHours + 2) {
                                            isPast = true;
                                        }
                                    }
                                    if (isPast) return null;
                                    // 3. Проверяем, выбрано ли это время сейчас пользователем
                                    const isSelected = bookingData.bookingTime instanceof Date &&
                                        bookingData.bookingTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) === time;

                                    // Итоговое состояние: кнопка отключена, если занято ИЛИ если время уже прошло (+2ч)
                                    const isDisabled = isOccupied || isPast;
                                    return (
                                        <button
                                            key={time}
                                            disabled={isOccupied}
                                            className={`time-btn ${isSelected ? 'active' : ''} ${isOccupied ? 'occupied' : ''}`}
                                            onClick={() => handleTimeSelect(time)}
                                        >
                                            {isOccupied ? "ЗАНЯТО"  : time}
                                        </button>
                                    );
                                })}
                            </div>
                            <div className="buttons-footer">
                                <button className="back-link" onClick={() => setStep(1)}>НАЗАД</button>
                                <button className="booking-next-btn" disabled={!bookingData.bookingTime} onClick={() => setStep(3)}>ПРОДОЛЖИТЬ</button>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="booking-step step-3">
                            <span className="step-number">3. ВАШИ ДАННЫЕ</span>
                            <div className="booking-inputs-grid">
                                <div className="input-container">
                                    <input type="text" placeholder="Ваше имя" className={`booking-input ${errors.clientName ? 'error-border' : ''}`} value={bookingData.clientName} onChange={(e) => updateBooking({ clientName: e.target.value })} />
                                    {errors.clientName && <span className="error-text">{errors.clientName}</span>}
                                </div>
                                <div className="input-container">
                                    <input type="tel" placeholder="+375 XX XXX XX XX" className={`booking-input ${errors.phoneNumber ? 'error-border' : ''}`} value={bookingData.phoneNumber} onChange={handlePhoneChange} />
                                    {errors.phoneNumber && <span className="error-text">{errors.phoneNumber}</span>}
                                </div>
                                <div className="input-container">
                                    <input
                                        type="email"
                                        placeholder="example@gmail.com"
                                        className={`booking-input ${errors.email ? 'error-border' : ''}`}
                                        value={bookingData.email}
                                        onChange={(e) => updateBooking({ email: e.target.value })}
                                    />
                                    {errors.email && <span className="error-text">{errors.email}</span>}
                                </div>
                                <textarea placeholder="Комментарий (необязательно)" className="booking-textarea" value={bookingData.comment} onChange={(e) => updateBooking({ comment: e.target.value })}></textarea>
                            </div>
                            <div className="telegram-checkbox-container">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={bookingData.useTelegram}
                                        onChange={(e) => updateBooking({ useTelegram: e.target.checked })}
                                    />
                                    <span className="checkbox-text">Уведомить о подтверждении в Telegram</span>
                                </label>
                            </div>
                            <div className="buttons-footer">
                                <button className="back-link" onClick={() => setStep(2)}>НАЗАД</button>
                                <button className="booking-finish-btn" onClick={handleSubmit}>ЗАБРОНИРОВАТЬ</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookingForm;