// Інтерфейс для об'єкта поста
export interface Post {
    id: number;
    title: string;
    body: string;
    createdAt: Date;
}

// Опціонально: інтерфейс для форми створення поста
export interface PostFormData {
    title: string;
    body: string;
}

// Тип для функції рендерингу поста
export type RenderPostFunction = (post: Post) => HTMLElement;