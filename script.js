document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. ФИКСАЦИЯ И ФОН ШАПКИ ПРИ СКРОЛЛЕ
    // ==========================================================================
    const header = document.querySelector('.header');

    function toggleHeaderScroll() {
        if (window.scrollY > 30) {
            header.classList.add('header--scrolled');
        } else {
            header.classList.remove('header--scrolled');
        }
    }

    // Проверяем сразу при загрузке (на случай если страницу обновили в середине)
    toggleHeaderScroll();
    window.addEventListener('scroll', toggleHeaderScroll);

    // ==========================================================================
    // 2. МОДАЛЬНОЕ ОКНО ДЛЯ КАРТОЧЕК УСЛУГ («УЗНАТЬ БОЛЬШЕ»)
    // ==========================================================================
    const servicesData = {
        'Уборка квартир': {
            text: 'Комплексная поддерживающая или генеральная уборка с профессиональным инвентарём и безопасной эко-химией.',
            items: [
                'Влажная уборка полов, плинтусов, дверей и подоконников',
                'Обеспыливание всей мебели, техники и осветительных приборов',
                'Дезинфекция и чистка сантехники и кухонной зоны до блеска',
                'Вынос бытового мусора и замена пакетов'
            ]
        },
        'Уборка офисов': {
            text: 'Регулярное поддержание чистоты в рабочих пространствах по удобному графику (утром, вечером или в выходные).',
            items: [
                'Уборка рабочих столов, оргтехники и переговорных комнат',
                'Мойка стеклянных перегородок и входных групп',
                'Дезинфекция санузлов и пополнение расходных материалов',
                'Работаем по договору с закрывающими документами'
            ]
        },
        'Уборка домов и коттеджей': {
            text: 'Бережный уход за загородной недвижимостью любой площади, включая сложные поверхности и панорамные окна.',
            items: [
                'Уборка жилых комнат, лестниц, балконов и террас',
                'Деликатный уход за натуральным деревом, камнем и плиткой',
                'Глубокая очистка кухни, бытовой техники и ванных комнат',
                'Выезд бригады со всем необходимым оборудованием'
            ]
        },
        'Уборка после ремонта': {
            text: 'Полное удаление строительной пыли, следов затирки, краски и скотча — подготовим помещение к комфортному заезду.',
            items: [
                'Обеспыливание стен, потолков и радиаторов промышленным пылесосом',
                'Бережное удаление следов цемента, клея и герметика',
                'Мойка окон, рам и откосов с двух сторон',
                'Финишная влажная уборка всех поверхностей'
            ]
        }
    };

    const modal = document.getElementById('service-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalText = document.getElementById('modal-text');
    const modalList = document.getElementById('modal-list');
    const serviceButtons = document.querySelectorAll('.service-card button');

    function closeModal() {
        modal.classList.remove('modal--open');
        modal.setAttribute('aria-hidden', 'true');
    }

    serviceButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.service-card');
            const title = card.querySelector('h3').textContent.trim();
            const data = servicesData[title];

            modalTitle.textContent = title;
            modalText.textContent = data ? data.text : card.querySelector('p').textContent;
            modalList.innerHTML = '';

            if (data && data.items) {
                data.items.forEach((point) => {
                    const li = document.createElement('li');
                    li.textContent = point;
                    modalList.appendChild(li);
                });
            }

            modal.classList.add('modal--open');
            modal.setAttribute('aria-hidden', 'false');
        });
    });

    // Закрытие по крестику, фону, кнопке «Заказать эту услугу» и клавише Escape
    modal.querySelectorAll('[data-modal-close], #modal-order-btn').forEach((el) => {
        el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('modal--open')) {
            closeModal();
        }
    });

    // ==========================================================================
    // 3. ПОДСТАНОВКА ВЫБРАННОГО ТАРИФА ИЛИ УСЛУГИ В ФОРМУ ЗАЯВКИ
    // ==========================================================================
    const selectedBox = document.getElementById('cta-selected');
    const selectedText = document.getElementById('cta-selected-text');
    const selectedClearBtn = document.getElementById('cta-selected-clear');
    const ctaSection = document.getElementById('cta');
    const priceButtons = document.querySelectorAll('.prices-card__btn');
    const modalOrderBtn = document.getElementById('modal-order-btn');

    function setSelectedService(label) {
        if (!selectedBox || !selectedText) return;
        selectedText.textContent = `Выбрано: ${label}`;
        selectedBox.hidden = false;
    }

    // Клик по кнопкам «Заказать» в секции тарифов
    priceButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.prices-card');
            const title = card.querySelector('.prices-card__title').textContent.trim();
            const price = card.querySelector('.prices-card__price').textContent.trim();

            setSelectedService(`Тариф «${title}» (${price})`);
            if (ctaSection) ctaSection.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Клик по кнопке «Заказать эту услугу» внутри модального окна
    if (modalOrderBtn) {
        modalOrderBtn.addEventListener('click', () => {
            setSelectedService(modalTitle.textContent.trim());
        });
    }

    // Сброс выбранного варианта по крестику
    if (selectedClearBtn) {
        selectedClearBtn.addEventListener('click', () => {
            selectedBox.hidden = true;
            selectedText.textContent = '';
        });
    }

    // ==========================================================================
    // 4. СЛАЙДЕР ОТЗЫВОВ (REVIEWS)
    // ==========================================================================
    const reviewsTrack = document.querySelector('.reviews__track');
    const reviewCards = reviewsTrack ? Array.from(reviewsTrack.children) : [];
    const prevArrow = document.querySelector('.reviews__arrow--prev');
    const nextArrow = document.querySelector('.reviews__arrow--next');

    if (reviewsTrack && reviewCards.length > 0 && prevArrow && nextArrow) {
        let currentIndex = 0;

        function getVisibleCardsCount() {
            if (window.innerWidth <= 680) return 1;
            if (window.innerWidth <= 1024) return 2;
            return 3;
        }

        function updateSlider() {
            const visibleCards = getVisibleCardsCount();
            const maxIndex = Math.max(0, reviewCards.length - visibleCards);

            if (currentIndex > maxIndex) {
                currentIndex = maxIndex;
            }

            const cardWidth = reviewCards[0].offsetWidth;
            const gap = 24;
            const offset = currentIndex * (cardWidth + gap);

            reviewsTrack.style.transform = `translateX(-${offset}px)`;

            // Блокируем левую стрелку в самом начале, а правую — на 6-м отзыве
            prevArrow.disabled = currentIndex === 0;
            nextArrow.disabled = currentIndex >= maxIndex;
        }

        nextArrow.addEventListener('click', () => {
            const visibleCards = getVisibleCardsCount();
            const maxIndex = Math.max(0, reviewCards.length - visibleCards);

            if (currentIndex < maxIndex) {
                currentIndex++;
                updateSlider();
            }
        });

        prevArrow.addEventListener('click', () => {
            if (currentIndex > 0) {
                currentIndex--;
                updateSlider();
            }
        });

        // Вызываем сразу при загрузке, чтобы левая стрелка на старте была заблокирована
        updateSlider();
        window.addEventListener('resize', updateSlider);
    }

    // ==========================================================================
    // 5. УМНАЯ МАСКА ТЕЛЕФОНА (+7) И ОТПРАВКА ФОРМЫ ЗАЯВКИ
    // ==========================================================================
    const ctaForm = document.querySelector('.cta__form');
    const phoneInput = ctaForm ? ctaForm.querySelector('input[type="tel"]') : null;

    if (phoneInput) {
        function formatPhone(value) {
            let digits = value.replace(/\D/g, '');

            // Если пользователь начал ввод с 8 или 9, приводим к формату 7...
            if (digits.startsWith('8')) {
                digits = '7' + digits.slice(1);
            } else if (digits.length > 0 && !digits.startsWith('7')) {
                digits = '7' + digits;
            }

            digits = digits.slice(0, 11); // Максимум 11 цифр

            if (digits.length === 0) return '';
            let formatted = '+7';
            if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
            if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
            if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
            if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);

            return formatted;
        }

        phoneInput.addEventListener('focus', () => {
            if (!phoneInput.value.trim()) {
                phoneInput.value = '+7 (';
            }
        });

        phoneInput.addEventListener('input', () => {
            phoneInput.value = formatPhone(phoneInput.value);
        });

        phoneInput.addEventListener('blur', () => {
            if (phoneInput.value === '+7 (' || phoneInput.value === '+7') {
                phoneInput.value = '';
            }
        });
    }

    if (ctaForm) {
        ctaForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Проверяем, что введены все 11 цифр номера
            const digitsCount = phoneInput ? phoneInput.value.replace(/\D/g, '').length : 0;
            if (digitsCount < 11) {
                phoneInput.focus();
                return;
            }

            // Удаляем старое уведомление, если оно уже было
            const oldSuccess = ctaForm.querySelector('.cta__success');
            if (oldSuccess) oldSuccess.remove();

            // Создаём и показываем сообщение об успехе
            const successMsg = document.createElement('p');
            successMsg.className = 'cta__success';
            successMsg.textContent = 'Спасибо! Ваша заявка принята. Мы перезвоним в течение 15 минут.';
            ctaForm.appendChild(successMsg);

            // Очищаем форму и плашку выбранного тарифа
            ctaForm.reset();
            if (selectedBox) {
                selectedBox.hidden = true;
                selectedText.textContent = '';
            }

            // Через 5 секунд плавно убираем уведомление
            setTimeout(() => {
                successMsg.remove();
            }, 5000);
        });
    }

    // Автоматическое обновление года в подвале
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

});

