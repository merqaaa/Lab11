import { Post, PostFormData } from './types.js';

// Глобальні змінні для DOM елементів
let postsContainer: HTMLDivElement;
let counterElement: HTMLDivElement;
let postsCountElement: HTMLSpanElement;
let titleInput: HTMLInputElement;
let bodyInput: HTMLTextAreaElement;
let addButton: HTMLButtonElement;
let clearButton: HTMLButtonElement;

// Масив для зберігання постів у пам'яті
let posts: Post[] = [];

/**
 * Ініціалізація додатку
 * Отримує всі необхідні DOM-елементи та додає обробники подій
 */
function initializeApp(): void {
    // Отримуємо всі DOM-елементи з відповідними типами
    postsContainer = document.getElementById('posts') as HTMLDivElement;
    counterElement = document.getElementById('counter') as HTMLDivElement;
    postsCountElement = document.getElementById('postsCount') as HTMLSpanElement;
    titleInput = document.getElementById('title') as HTMLInputElement;
    bodyInput = document.getElementById('body') as HTMLTextAreaElement;
    addButton = document.getElementById('addPost') as HTMLButtonElement;
    clearButton = document.getElementById('clearPosts') as HTMLButtonElement;

    // Перевіряємо, чи всі елементи знайдені
    if (!postsContainer || !counterElement || !titleInput || !bodyInput || !addButton || !clearButton) {
        console.error('Не всі необхідні елементи знайдені в DOM');
        return;
    }

    // Додаємо обробники подій
    addButton.addEventListener('click', handleAddPost);
    clearButton.addEventListener('click', handleClearPosts);

    // Завантажуємо збережені пости з localStorage (якщо є)
    loadPostsFromStorage();

    // Оновлюємо лічильник
    updateCounter();
}

/**
 * Обробник додавання нового поста
 * @param event - Подія кліку миші
 */
function handleAddPost(event: MouseEvent): void {
    event.preventDefault();
    
    // Отримуємо дані з форми
    const formData: PostFormData = {
        title: titleInput.value.trim(),
        body: bodyInput.value.trim()
    };

    // Валідація даних
    if (!formData.title || !formData.body) {
        alert('Будь ласка, заповніть всі поля!');
        return;
    }

    // Створюємо новий об'єкт поста
    const newPost: Post = {
        id: Date.now(), // Використовуємо timestamp як унікальний ID
        title: formData.title,
        body: formData.body,
        createdAt: new Date()
    };

    // Додаємо пост до масиву
    posts.push(newPost);

    // Рендеримо пост та додаємо до DOM
    const postElement = renderPost(newPost);
    postsContainer.appendChild(postElement);

    // Очищуємо поля форми
    clearForm();

    // Оновлюємо лічильник
    updateCounter();

    // Зберігаємо пости в localStorage
    savePostsToStorage();

    // Показуємо повідомлення про успіх
    showNotification('Пост успішно додано!', 'success');
}

/**
 * Обробник очищення всіх постів
 * @param event - Подія кліку миші
 */
function handleClearPosts(event: MouseEvent): void {
    event.preventDefault();
    
    if (posts.length === 0) {
        showNotification('Немає постів для видалення', 'info');
        return;
    }

    if (confirm('Ви впевнені, що хочете видалити всі пости?')) {
        clearPosts();
        showNotification('Всі пости видалено', 'warning');
    }
}

/**
 * Рендерить пост у вигляді DOM-елемента
 * @param post - Об'єкт поста для рендерингу
 * @returns DOM-елемент поста
 */
function renderPost(post: Post): HTMLElement {
    // Створюємо головний контейнер для поста
    const postDiv = document.createElement('div');
    postDiv.className = 'post';
    postDiv.dataset.postId = post.id.toString();

    // Створюємо заголовок
    const titleElement = document.createElement('h3');
    titleElement.textContent = post.title;
    postDiv.appendChild(titleElement);

    // Створюємо текст поста
    const bodyElement = document.createElement('p');
    bodyElement.textContent = post.body;
    postDiv.appendChild(bodyElement);

    // Створюємо блок з датою
    const dateElement = document.createElement('small');
    dateElement.textContent = formatDate(post.createdAt);
    postDiv.appendChild(dateElement);

    // Створюємо кнопку видалення окремого поста
    const deleteButton = document.createElement('button');
    deleteButton.textContent = 'Видалити';
    deleteButton.className = 'delete-btn';
    deleteButton.style.cssText = `
        background-color: #e74c3c;
        color: white;
        border: none;
        padding: 5px 10px;
        border-radius: 3px;
        cursor: pointer;
        margin-top: 10px;
        font-size: 14px;
    `;
    
    deleteButton.addEventListener('click', (event: MouseEvent) => {
        event.stopPropagation();
        deletePost(post.id);
    });
    
    postDiv.appendChild(deleteButton);

    return postDiv;
}

/**
 * Видаляє конкретний пост за ID
 * @param postId - ID поста для видалення
 */
function deletePost(postId: number): void {
    // Видаляємо пост з масиву
    posts = posts.filter(post => post.id !== postId);
    
    // Видаляємо пост з DOM
    const postElement = postsContainer.querySelector(`[data-post-id="${postId}"]`);
    if (postElement) {
        postElement.remove();
    }
    
    // Оновлюємо лічильник та зберігаємо зміни
    updateCounter();
    savePostsToStorage();
    showNotification('Пост видалено', 'warning');
}

/**
 * Очищує всі пости
 */
function clearPosts(): void {
    // Очищуємо масив постів
    posts = [];
    
    // Очищуємо контейнер постів
    postsContainer.innerHTML = '<p class="empty-message">Постів ще немає. Додайте свій перший пост!</p>';
    
    // Оновлюємо лічильник
    updateCounter();
    
    // Очищуємо localStorage
    localStorage.removeItem('blogPosts');
}

/**
 * Оновлює лічильник постів
 */
function updateCounter(): void {
    const count = posts.length;
    counterElement.textContent = `Усього постів: ${count}`;
    postsCountElement.textContent = count.toString();
    
    // Оновлюємо стиль лічильника в залежності від кількості
    if (count === 0) {
        counterElement.style.backgroundColor = '#f8f9fa';
        counterElement.style.color = '#6c757d';
    } else if (count < 5) {
        counterElement.style.backgroundColor = '#d4edda';
        counterElement.style.color = '#155724';
    } else {
        counterElement.style.backgroundColor = '#cce5ff';
        counterElement.style.color = '#004085';
    }
}

/**
 * Очищує форму введення
 */
function clearForm(): void {
    titleInput.value = '';
    bodyInput.value = '';
    titleInput.focus();
}

/**
 * Форматує дату у читабельний формат
 * @param date - Дата для форматування
 * @returns Відформатований рядок дати
 */
function formatDate(date: Date): string {
    return date.toLocaleString('uk-UA', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Показує тимчасове повідомлення
 * @param message - Текст повідомлення
 * @param type - Тип повідомлення (success, error, warning, info)
 */
function showNotification(message: string, type: 'success' | 'error' | 'warning' | 'info'): void {
    // Видаляємо попередні повідомлення
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Створюємо нове повідомлення
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Стилі для повідомлення
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 4px;
        color: white;
        font-weight: 600;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    // Кольори в залежності від типу
    const colors = {
        success: '#28a745',
        error: '#dc3545',
        warning: '#ffc107',
        info: '#17a2b8'
    };
    
    notification.style.backgroundColor = colors[type];
    
    // Додаємо анімацію
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes fadeOut {
            from { opacity: 1; }
            to { opacity: 0; }
        }
    `;
    document.head.appendChild(style);
    
    // Додаємо повідомлення до DOM
    document.body.appendChild(notification);
    
    // Автоматично видаляємо через 3 секунди
    setTimeout(() => {
        notification.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

/**
 * Зберігає пости в localStorage
 */
function savePostsToStorage(): void {
    try {
        // Конвертуємо дати в рядки перед збереженням
        const postsToSave = posts.map(post => ({
            ...post,
            createdAt: post.createdAt.toISOString()
        }));
        localStorage.setItem('blogPosts', JSON.stringify(postsToSave));
    } catch (error) {
        console.error('Помилка збереження постів:', error);
    }
}

/**
 * Завантажує пости з localStorage
 */
function loadPostsFromStorage(): void {
    try {
        const savedPosts = localStorage.getItem('blogPosts');
        if (savedPosts) {
            const parsedPosts = JSON.parse(savedPosts);
            
            // Конвертуємо рядки дат назад в об'єкти Date
            posts = parsedPosts.map((post: any) => ({
                ...post,
                createdAt: new Date(post.createdAt)
            }));
            
            // Рендеримо завантажені пости
            posts.forEach(post => {
                const postElement = renderPost(post);
                postsContainer.appendChild(postElement);
            });
            
            // Приховуємо повідомлення про відсутність постів, якщо вони є
            if (posts.length > 0) {
                const emptyMessage = postsContainer.querySelector('.empty-message');
                if (emptyMessage) {
                    emptyMessage.remove();
                }
            }
        }
    } catch (error) {
        console.error('Помилка завантаження постів:', error);
        // Якщо виникла помилка, очищуємо localStorage
        localStorage.removeItem('blogPosts');
    }
}

// Ініціалізуємо додаток після завантаження DOM
document.addEventListener('DOMContentLoaded', initializeApp);