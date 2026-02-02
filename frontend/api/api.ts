import 'dotenv/config';

async function send(method: string, url: string, data?: unknown){
    const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND}${url}`, {
        method: method,
        headers: {"Content-Type": "application/json"},
        body: (data)? JSON.stringify(data): null,
        credentials: "include"
    });
    const json = await res.json();
    if (res.status != 200) {
        throw json;
    }
    return json;
}

export function signup(name: string, email: string, password: string) {
    return send("PUT", `/api/signup/`, {name, email, password});
}

export function signin(email: string, password: string) {
    return send("POST", `/api/signin/`, {email, password});
}