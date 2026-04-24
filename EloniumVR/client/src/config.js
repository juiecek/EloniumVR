export const API_BASE_URL = 'http://localhost:5261';
export const UPLOADS_URL = `${API_BASE_URL}/uploads`;

// Универсальная функция для получения пути к картинке
export const getFileUrl = (path) => {
    if (!path) return '/services/default-game.jpg'; // Заглушка, если пути нет
    if (path.startsWith('http')) return path; // Если путь уже полный

    // Если путь начинается со слеша, убираем его, чтобы не было двойного //
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;

    // Если в пути из БД уже есть "uploads/", не дублируем его
    if (cleanPath.startsWith('uploads/')) {
        return `${API_BASE_URL}/${cleanPath}`;
    }

    return `${UPLOADS_URL}/${cleanPath}`;
};