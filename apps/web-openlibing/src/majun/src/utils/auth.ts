import * as Cookies from 'js-cookie';

export const TokenKey = 'token';

export function getToken(): any {
  return Cookies.get(TokenKey);
}

export function setToken(token: string): any {
  return Cookies.set(TokenKey, token, { expires: 7 });
}

export function removeToken(): void {
  return Cookies.remove(TokenKey);
}

export function setCookie(key: string, value: string, expires: number): any {
  return Cookies.set(key, value, { expires: expires });
}
