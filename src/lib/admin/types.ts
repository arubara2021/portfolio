export type LoginState = {
  error: string | null;
};

export const initialLoginState: LoginState = {
  error: null,
};

export type PostFormField = "title" | "slug" | "excerpt" | "content" | "tags";

export type PostFormState = {
  error: string | null;
  fieldErrors: Partial<Record<PostFormField, string>>;
};

export const initialPostFormState: PostFormState = {
  error: null,
  fieldErrors: {},
};
