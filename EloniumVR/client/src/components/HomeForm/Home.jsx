import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../../App.css';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { getFileUrl } from '../../config';

const Home = ({ onBookClick }) => {
    // --- СОСТОЯНИЯ (STATES) ---
    const [games, setGames] = useState([]);
    const [services, setServices] = useState([]);
    const [occupiedSlots, setOccupiedSlots] = useState([]);
    const [selectedGame, setSelectedGame] = useState(null);
    const [isWeekend, setIsWeekend] = useState(false);
    const [errors, setErrors] = useState({});
    const [news, setNews] = useState([]);
    const navigate = useNavigate();
    // Состояния для бронирования
    const [step, setStep] = useState(1);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [bookingData, setBookingData] = useState({
        clientName: '',
        phoneNumber: '',
        email: '',
        serviceName: '',
        guestCount: 1,
        duration: 1,
        bookingTime: null,
        comment: '',
        agreedToRules: true,
        useTelegram: false
    });

    const timeSlots = ["10:00","10:30", "11:00",'11:30', "12:00", "12:30","13:00","13:30", "14:00", "14:30","15:00","15:30", "16:00", "16:30","17:00","17:30", "18:00","18:30","19:00","19:30","20:00","20:30","21:00","21:30","22:00"];
    const heroStyle = {
        backgroundImage: `url(${getFileUrl('hero-bg.jpg')})`,
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat'
    };
    const bannerStyle = {
        backgroundImage: `url(${getFileUrl('events-banner.jpg')})`,
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat'
    };

    const ctaStyle = {
        backgroundImage: `url(${getFileUrl('booking.png')})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed', // Сохраняем эффект фиксации
        backgroundRepeat: 'no-repeat'
    };
    // --- ЗАГРУЗКА ДАННЫЕ (API) ---
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [gamesRes, servicesRes] = await Promise.all([
                    axios.get('http://localhost:5261/api/games'),
                    axios.get('http://localhost:5261/api/services')
                ]);
                setGames(gamesRes.data);
                setServices(servicesRes.data);
            } catch (err) {
                console.error("Ошибка загрузки данных:", err);
            }
        };
        fetchData();
    }, []);


    // --- ЗАГРУЗКА ЗАНЯТЫХ СЛОТОВ ПРИ СМЕНЕ ДАТЫ ---
    useEffect(() => {
        const loadSlots = async () => {
            if (!selectedDate || step !== 2) return;
            try {
                // Формируем дату без учета смещения UTC (YYYY-MM-DD)
                const year = selectedDate.getFullYear();
                const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
                const day = String(selectedDate.getDate()).padStart(2, '0');
                const dateStr = `${year}-${month}-${day}`;

                console.log("Запрос слотов на дату:", dateStr);
                const response = await axios.get(`http://localhost:5261/api/bookings/occupied-slots?date=${dateStr}`);

                setOccupiedSlots(response.data);
            } catch (error) {
                console.error("Ошибка при получении занятых слотов:", error);
            }
        };
        loadSlots();
    }, [selectedDate, step]);

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const response = await fetch('http://localhost:5261/api/news');
                const data = await response.json();
                setNews(data);
            } catch (error) {
                console.error("Ошибка при загрузке новостей:", error);
            }
        };
        fetchNews();
    }, []);

    // 3. Функцию обрезки текста можно оставить просто как вспомогательную
    const truncateText = (text, length) => {
        if (!text) return "";
        return text.length <= length ? text : text.substring(0, length) + "...";
    };

    // --- ЛОГИКА (HANDLERS) ---
    const updateBooking = (fields) => {
        setBookingData(prev => ({ ...prev, ...fields }));
    };

    const handleTimeSelect = (time) => {
        const [hours, minutes] = time.split(':').map(Number);

        // Создаем копию даты, чтобы не мутировать состояние напрямую
        const bookingDateTime = new Date(selectedDate);

        // Устанавливаем часы и минуты локально
        // Это сработает корректно и для "сегодня", и для любой другой даты
        bookingDateTime.setHours(hours, minutes, 0, 0);

        updateBooking({ bookingTime: bookingDateTime });
    };
    // Функция для проверки телефона (белорусский формат +375 ...)
    const validatePhone = (phone) => {
        // Проверяет строго: +375 (пробел) 2 цифры (пробел) 3 цифры (пробел) 2 цифры (пробел) 2 цифры
        const phoneRegex = /^\+375\s\d{2}\s\d{3}\s\d{2}\s\d{2}$/;
        return phoneRegex.test(phone);
    };

    // Функция для проверки почты
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };
    const handlePhoneChange = (e) => {
        let input = e.target.value;

        // 1. Оставляем только цифры (удаляем всё остальное)
        let numbers = input.replace(/\D/g, '');

        // 2. Если пользователь вводит 375 в начале, или мы сами его подставляем
        if (!numbers.startsWith('375')) {
            numbers = '375' + numbers;
        }

        // Ограничиваем длину (375 + 9 цифр номера = 12 цифр)
        numbers = numbers.substring(0, 12);

        // 3. Форматируем: +375 XX XXX XX XX
        let formatted = '+375';
        if (numbers.length > 3) {
            formatted += ' ' + numbers.substring(3, 5); // Код (29, 33 и т.д.)
        }
        if (numbers.length > 5) {
            formatted += ' ' + numbers.substring(5, 8); // Первая часть номера
        }
        if (numbers.length > 8) {
            formatted += ' ' + numbers.substring(8, 10); // Вторая часть
        }
        if (numbers.length > 10) {
            formatted += ' ' + numbers.substring(10, 12); // Третья часть
        }

        updateBooking({ phoneNumber: formatted });
    };

    const handleSubmit = async () => {
        const { clientName, phoneNumber, email, agreedToRules, bookingTime } = bookingData;

        // --- ВАЛИДАЦИЯ ---
        // Очищаем ошибки перед новой проверкой
        setErrors({});
        let newErrors = {};

        if (!bookingTime) {
            newErrors.bookingTime = "Пожалуйста, выберите время!";
        }

        if (clientName.trim().length < 2) {
            newErrors.clientName = "Пожалуйста, введите имя (минимум 2 символа).";
        }

        if (!validatePhone(phoneNumber)) {
            newErrors.phone = "Формат: +375 XX XXX XX XX";
        }

        if (!validateEmail(email)) {
            newErrors.email = "Введите корректный email (например, mail@gmail.com).";
        }

        if (!agreedToRules) {
            newErrors.rules = "Необходимо ваше согласие.";
        }

        // Если есть хоть одна ошибка — прерываем отправку
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        // Если ошибок нет — отправляем форму...

        // --- ОТПРАВКА ---
        try {
            const bTime = bookingData.bookingTime;
            // Ручная сборка строки даты-времени без UTC смещений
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

                // Очистка формы
                setStep(1);
                setBookingData({
                    clientName: '', phoneNumber: '', email: '', serviceName: '',
                    guestCount: 1, duration: 1, bookingTime: null, comment: '', agreedToRules: true, useTelegram: false
                });
            }
        } catch (error) {
            Swal.fire('Ошибка', 'Не удалось отправить заявку', 'error');
        }
    };

    // Функция для плавного скролла к ценам
    const scrollToPrice = (id) => {
        const element = document.getElementById(`price-service-${id}`);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    

    return (
        <div className="home-page">
            {/* ГЛАВНЫЙ БАННЕР */}
            <section className="hero-section" style={heroStyle}>
                <div className="hero-overlay">
                    <div className="hero-content">
                        <h1 className="hero-title">ПОГРУЗИТЕСЬ В НОВУЮ <br /> РЕАЛЬНОСТЬ С ELONIUM</h1>
                        <p className="hero-subtitle">Лучший VR-клуб для отдыха и праздников.</p>
                        <button
                            className="yellow-btn main-hero-btn"
                            onClick={onBookClick} // Используем функцию открытия модалки
                        >
                            ЗАБРОНИРОВАТЬ
                        </button>
                    </div>
                </div>
            </section>

            {/* НАШИ УСЛУГИ */}
            <section className="services-section">
                <div className="container">
                    <h2 className="services-main-title">НАШИ УСЛУГИ</h2>
                    <div className="services-grid">
                        {services.filter(s => s.name !== 'МЕРОПРИЯТИЕ').map((service) => (
                            <div className="service-item" key={service.id} onClick={() => scrollToPrice(service.id)} style={{ cursor: 'pointer' }}>
                                <div className="service-card-content">
                                    <h3>{service.name}</h3>
                                    <p>{service.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ПРАЗДНИКИ */}
            <section className="events-banner-section" style={bannerStyle}>
                <div className="events-banner-overlay">
                    <div className="container events-flex-container">
                        <div className="events-content-left">
                            <h2>ОТМЕЧАЙТЕ ПРАЗДНИКИ У НАС</h2>
                            <p>Незабываемые эмоции для детей и взрослых. Полная аренда клуба, лаунж-зона и лучшие игры.</p>
                        </div>
                        <div className="events-content-right">
                            <button className="yellow-btn large-btn" onClick={onBookClick}>ЗАБРОНИРОВАТЬ</button>
                        </div>
                    </div>
                </div>
            </section>

            {/* ПОПУЛЯРНЫЕ ИГРЫ */}
            <section className="popular-games-section">
                <div className="container">
                    <h2 className="section-title">ПОПУЛЯРНЫЕ ИГРЫ</h2>
                    <div className="games-scroll-container">
                        {games.map((game) => (
                            <div
                                className={`game-card ${selectedGame?.id === game.id ? 'active' : ''}`}
                                key={game.id}
                                onClick={() => navigate(`/game/${game.id}`)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className="game-image-wrapper">
                                    <img src={getFileUrl(game.imagePath)} alt={game.title} />
                                    <div className="game-card-overlay">
                                        <span className="tag players-tag">{game.minPlayers}-{game.maxPlayers} ИГР.</span>
                                    </div>
                                </div>
                                <h3 className="game-card-title">{game.title}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* БЛОК 5: СТОИМОСТЬ */}

            <section className="pricing-section">

                <div className="container">

                    <h2 className="section-title">СТОИМОСТЬ</h2>



                    {/* Переключатель */}

                    <div className="price-toggle-container">

                        <div className="price-toggle">

                            <button className={`toggle-btn ${!isWeekend ? 'active' : ''}`} onClick={() => setIsWeekend(false)}>БУДНИ</button>

                            <button className={`toggle-btn ${isWeekend ? 'active' : ''}`} onClick={() => setIsWeekend(true)}>ВЫХОДНЫЕ</button>

                        </div>

                    </div>



                    {/* Верхняя сетка (все услуги, кроме Мероприятия) */}

                    <div className="prices-grid">

                        {services.filter(s => s.name !== 'МЕРОПРИЯТИЕ').map((service) => (

                            <div className="price-card" key={service.id}>

                                <div className="price-card-header">

                                    <span className="service-name-label">{service.name}</span>

                                    <h3 className="service-price">ОТ {isWeekend ? service.priceWeekend : service.priceWeekday} РУБ.</h3>

                                    <p className="service-duration">ЗА 60 МИНУТ</p>

                                </div>

                                <ul className="service-features-list">

                                    {service.features?.map(f => <li key={f.id}>{f.text}</li>)}

                                </ul>

                                <button className="yellow-btn booking-btn" onClick={onBookClick}>ЗАБРОНИРОВАТЬ</button>

                            </div>

                        ))}

                    </div>



                    {/* Нижний блок (только Мероприятие) */}

                    {services.filter(s => s.name === 'МЕРОПРИЯТИЕ').map((event) => (

                        <div className="event-promo-grid" key={event.id}>

                            <div className="promo-image-box">

                                <img src={getFileUrl('party/event-left.jpg')} alt="Party 1" />

                            </div>



                            <div className="event-main-card">

                                <div className="event-card-header">

                                    <span className="event-label">{event.name}</span>

                                    <h3 className="event-price">ОТ {isWeekend ? event.priceWeekend : event.priceWeekday} РУБ.</h3>

                                    <p className="event-duration">ЗА 2 ЧАСА</p>

                                </div>

                                <ul className="event-features">

                                    {event.features?.map(f => <li key={f.id}>{f.text}</li>)}

                                </ul>

                                <button className="yellow-btn booking-btn" onClick={onBookClick}>ЗАБРОНИРОВАТЬ</button>

                            </div>



                            <div className="promo-image-box">

                                <img src={getFileUrl('party/event-right.jpg')} alt="Party 2" />

                            </div>

                        </div>

                    ))}

                </div>

            </section>

            {/* БРОНИРОВАНИЕ (МНОГОШАГОВАЯ ФОРМА) */}
            <section className="booking-section" id="booking">
                <div className="container">
                    <h2 className="booking-main-title">ЗАБРОНИРОВАТЬ ВРЕМЯ ДЛЯ ИГРЫ</h2>
                    <div className="booking-card">
                        <div className="booking-image-side">
                            <img src={getFileUrl('booking.png')} alt="VR Game" />
                        </div>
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
                                            {services.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="booking-params">
                                        <div className="param-item">
                                            <span>Количество человек</span>
                                            <div className="counter-box">
                                                <button onClick={() => updateBooking({ guestCount: Math.max(1, bookingData.guestCount - 1) })}>-</button>
                                                <span className="count-value">{bookingData.guestCount}</span>
                                                <button onClick={() => updateBooking({ guestCount: bookingData.guestCount + 1 })}>+</button>
                                            </div>
                                        </div>
                                        <div className="param-item">
                                            <span>Продолжительность (часов)</span>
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
                                    <button className="booking-next-btn" disabled={!bookingData.serviceName} onClick={() => setStep(2)}>ПРОДОЛЖИТЬ</button>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="booking-step step-2">
                                    <span className="step-number">2. ДАТА И ВРЕМЯ</span>

                                    <div className="calendar-time-container">
                                        <div className="calendar-wrapper">
                                            <label className="date-label">ВЫБЕРИТЕ ДАТУ</label>
                                            <input
                                                type="date"
                                                className="booking-date-input"
                                                // Ограничиваем выбор: нельзя выбрать дату раньше сегодняшней
                                                min={new Date().toISOString().split("T")[0]}
                                                // Привязываем значение к нашему состоянию
                                                value={selectedDate instanceof Date && !isNaN(selectedDate)
                                                    ? selectedDate.toISOString().split("T")[0]
                                                    : ""}
                                                onChange={(e) => {
                                                    const newDate = new Date(e.target.value);
                                                    if (!isNaN(newDate)) setSelectedDate(newDate);
                                                }}
                                            />
                                        </div>

                                        <div className="time-slots-wrapper">
                                            <span>Доступное время</span>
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
                                                            // Теперь isOccupied определена и ошибка исчезнет
                                                            disabled={isOccupied}
                                                            className={`time-btn ${isSelected ? 'active' : ''} ${isOccupied ? 'occupied' : ''}`}
                                                            onClick={() => handleTimeSelect(time)}
                                                        >
                                                            {isOccupied ? "ЗАНЯТО" : time}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="buttons-footer">
                                        <button className="back-link" onClick={() => setStep(1)}>НАЗАД</button>
                                        <button
                                            className="booking-next-btn"
                                            disabled={!bookingData.bookingTime}
                                            onClick={() => setStep(3)}
                                        >
                                            ПРОДОЛЖИТЬ
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="booking-step step-3">
                                    <span className="step-number">3. КОНТАКТНЫЕ ДАННЫЕ</span>
                                    <div className="booking-inputs-grid">

                                        {/* ИМЯ */}
                                        <div className="input-field">
                                            <label>ИМЯ</label>
                                            <input
                                                type="text"
                                                placeholder="Ваше имя"
                                                value={bookingData.clientName}
                                                style={errors.clientName ? { borderColor: '#ff4444' } : {}}
                                                onChange={(e) => {
                                                    updateBooking({ clientName: e.target.value });
                                                    if (errors.clientName) setErrors(prev => ({ ...prev, clientName: null }));
                                                }}
                                            />
                                            {errors.clientName && <span className="error-text">{errors.clientName}</span>}
                                        </div>

                                        {/* ТЕЛЕФОН */}
                                        <div className="input-field">
                                            <label>ТЕЛЕФОН</label>
                                            <input
                                                type="tel"
                                                placeholder="+375 XX XXX XX XX"
                                                value={bookingData.phoneNumber}
                                                style={errors.phone ? { borderColor: '#ff4444' } : {}}
                                                onChange={(e) => {
                                                    handlePhoneChange(e);
                                                    if (errors.phone) setErrors(prev => ({ ...prev, phone: null }));
                                                }}
                                                maxLength="19"
                                            />
                                            {errors.phone && <span className="error-text">{errors.phone}</span>}
                                        </div>

                                        {/* EMAIL */}
                                        <div className="input-field full-width">
                                            <label>EMAIL</label>
                                            <input
                                                type="email"
                                                placeholder="mail@example.com"
                                                value={bookingData.email}
                                                style={errors.email ? { borderColor: '#ff4444' } : {}}
                                                onChange={(e) => {
                                                    updateBooking({ email: e.target.value });
                                                    if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                                                }}
                                            />
                                            {errors.email && <span className="error-text">{errors.email}</span>}
                                        </div>

                                        <div className="input-field full-width">
                                            <label>КОММЕНТАРИЙ</label>
                                            <textarea value={bookingData.comment} onChange={(e) => updateBooking({ comment: e.target.value })}></textarea>
                                        </div>
                                    </div>

                                    <div className="rules-checkbox">
                                        <input
                                            type="checkbox"
                                            id="rules"
                                            checked={bookingData.agreedToRules}
                                            onChange={(e) => {
                                                updateBooking({ agreedToRules: e.target.checked });
                                                if (errors.rules) setErrors(prev => ({ ...prev, rules: null }));
                                            }}
                                        />
                                        <label htmlFor="rules" style={errors.rules ? { color: '#ff4444' } : {}}>Я согласен с правилами</label>
                                        {errors.rules && <div className="error-text">{errors.rules}</div>}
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
            </section>

            <section>
                <div className="news-container">
                    <h2 className="news-title">НОВОСТИ</h2>
                    <div className="news-grid">
                        {news.map((item) => (
                            <div key={item.id} className="news-card">
                                <div className="news-image-wrapper">
                                    <img src={getFileUrl(item.imagePath)} alt={item.title} />
                                    <div className="news-date">
                                        {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                                    </div>
                                </div>
                                <div className="news-info">
                                    <h3>{item.title}</h3>
                                    <p>{truncateText(item.content, 80)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="cta-section" style={ctaStyle}>
                <div className="cta-overlay"></div>
                <div className="cta-container">
                    <h2 className="cta-title">Готовы к приключениям?</h2>
                    <p className="cta-description">
                        Забронируйте игровое время прямо сейчас и погрузитесь в мир виртуальной реальности вместе с EloniumVR.
                    </p>
                    <button
                        className="yellow-btn cta-btn-large"
                        onClick={onBookClick}
                    >
                        ЗАБРОНИРОВАТЬ
                    </button>
                </div>
            </section>
        </div>
    );
};

export default Home;