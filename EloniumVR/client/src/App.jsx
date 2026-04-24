import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './components/HomeForm/Home';
import About from './components/AboutForm/About';
import Arena from './components/ArenaForm/Arena';
import History from './components/HistoryForm/History';
import Gallery from './components/GalleryForm/Gallery';
import FAQ from './components/FAQForm/FAQ';
import Events from './components/EventsForm/Events';
import Price from './components/PriceForm/Price';
import BookingForm from './components/BookingForm/BookingForm';
import GamesCatalog from './components/GamesCatalogForm/GamesCatalog';
import GameDetail from './components/GameDetailForm/GameDetail';
import Contacts from './components/ContactsForm/Contacts';
import ScrollToTop from "./components/ScrollToTop";
import AdminPanel from './components/AdminForm/AdminPanel';
import News from './components/NewsForm/News';
import NewsDetail from './components/NewsForm/NewsDetail';


function App() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const openModal = () => setIsModalOpen(true);

    // Вспомогательный компонент для сайта с Header/Footer
    const MainLayout = () => (
        <>
            <Header onBookClick={openModal} />
            <main>
                <Routes>
                    <Route path="/" element={<Home onBookClick={openModal} />} />
                    <Route path="/game/:id" element={<GameDetail onBookClick={openModal} />} />
                    <Route path="/about" element={<About onBookClick={openModal} />} />
                    <Route path="/arena" element={<Arena onBookClick={openModal} />} />
                    <Route path="/history" element={<History />} />
                    <Route path="/gallery" element={<Gallery />} />
                    <Route path="/faq" element={<FAQ />} />
                    <Route path="/events" element={<Events onBookClick={openModal} />} />
                    <Route path="/price" element={<Price onBookClick={openModal} />} />
                    <Route path="/games" element={<GamesCatalog />} />
                    <Route path="/games/:id" element={<GameDetail onBookClick={openModal} />} />
                    <Route path="/contacts" element={<Contacts />} />
                    <Route path="/news" element={<News />} />
                    <Route path="/news/:id" element={<NewsDetail />} />
                </Routes>
            </main>
            <BookingForm isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
            <Footer />
        </>
    );

    return (
        <Router>
            <ScrollToTop />
            <div className="App">
                <Routes>
                    {/* Админка - СОВСЕМ ОТДЕЛЬНО */}
                    <Route path="/elonium-master-777" element={<AdminPanel />} />

                    {/* Все остальные страницы сайта */}
                    <Route path="/*" element={<MainLayout />} />
                </Routes>
            </div>
        </Router>
    );
}
export default App;