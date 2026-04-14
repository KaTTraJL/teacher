// Бургер-меню для мобильных устройств
document.addEventListener('DOMContentLoaded', function() {
    const burger = document.querySelector('.burger');
    const menu = document.querySelector('.menu');
    
    if (burger) {
        burger.addEventListener('click', function() {
            menu.classList.toggle('active');
        });
    }
    
    // Обработка формы, если она есть на странице
    const form = document.getElementById('feedback-form');
    if (form) {
        setupForm(form);
    }
});

// Настройка формы обратной связи
function setupForm(form) {
    const submitBtn = document.getElementById('submit-btn');
    const statusDiv = document.getElementById('form-status');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Очищаем предыдущие ошибки
        clearErrors();
        
        // Сбор данных
        const name = document.getElementById('name')?.value.trim() || '';
        const className = document.getElementById('class')?.value || '';
        const email = document.getElementById('email')?.value.trim() || '';
        const message = document.getElementById('message')?.value.trim() || '';
        const captcha = document.getElementById('captcha')?.value.trim() || '';
        
        // Валидация
        let isValid = true;
        
        if (!name) {
            showError('name', 'Пожалуйста, введите ваше имя');
            isValid = false;
        } else if (name.length < 2) {
            showError('name', 'Имя должно содержать минимум 2 символа');
            isValid = false;
        }
        
        if (!message) {
            showError('message', 'Пожалуйста, напишите сообщение');
            isValid = false;
        } else if (message.length < 10) {
            showError('message', 'Сообщение должно содержать минимум 10 символов');
            isValid = false;
        }
        
        if (email && !isValidEmail(email)) {
            showError('email', 'Введите корректный email (например, name@example.com)');
            isValid = false;
        }
        
        if (!captcha || captcha !== '4') {
            showError('captcha', 'Неверный ответ. Попробуйте ещё раз');
            isValid = false;
        }
        
        if (!isValid) {
            showNotification('Пожалуйста, исправьте ошибки в форме', 'error');
            return;
        }
        
        // Отключаем кнопку и показываем загрузку
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Отправка... <i class="fas fa-spinner fa-pulse"></i>';
        
        // Формируем данные для отправки
        const formData = new FormData();
        formData.append('name', name);
        formData.append('class', className);
        formData.append('email', email);
        formData.append('message', message);
        formData.append('_subject', `Сообщение от ученика ${name} (${className || 'класс не указан'})`);
        
        try {
            // Отправка на сервис Formspree
            const response = await fetch(form.action, {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                showNotification('Сообщение успешно отправлено! Я отвечу вам в ближайшее время.', 'success');
                form.reset();
            } else {
                throw new Error('Ошибка отправки');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showNotification('Произошла ошибка. Попробуйте позже или напишите на почту teacher@school.ru', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Отправить сообщение <i class="fas fa-paper-plane"></i>';
        }
    });
}

// Показать ошибку под конкретным полем
function showError(fieldId, message) {
    const field = document.getElementById(fieldId);
    const errorSpan = document.getElementById(`${fieldId}-error`);
    if (field) {
        field.classList.add('error-input');
    }
    if (errorSpan) {
        errorSpan.textContent = message;
    }
}

// Очистить все ошибки
function clearErrors() {
    const errorInputs = document.querySelectorAll('.error-input');
    errorInputs.forEach(el => el.classList.remove('error-input'));
    
    const errorMessages = document.querySelectorAll('.error-message');
    errorMessages.forEach(el => el.textContent = '');
}

// Проверка email
function isValidEmail(email) {
    const re = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    return re.test(email);
}

// Всплывающее уведомление
function showNotification(message, type) {
    // Удаляем старые уведомления
    const oldNotif = document.querySelector('.notification');
    if (oldNotif) oldNotif.remove();
    
    const notif = document.createElement('div');
    notif.className = `notification ${type}`;
    notif.innerHTML = message;
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.remove();
    }, 5000);
}