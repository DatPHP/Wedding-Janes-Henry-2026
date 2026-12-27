"use client";

import { useEffect, useState } from "react";
import type { Moment } from "@/lib/moments";

// Dùng chung một request cho NavBar và WeddingMoments
let request: Promise<Moment[]> | null = null;

function loadMoments(): Promise<Moment[]> {
    request ??= fetch("/api/moments")
        .then((res) => (res.ok ? res.json() : []))
        .then((data) => (Array.isArray(data) ? data : []))
        .catch(() => []);
    return request;
}

/** Ảnh khoảnh khắc đám cưới; mảng rỗng khi đang tải, lỗi hoặc chưa có ảnh */
export function useMoments(): Moment[] {
    const [moments, setMoments] = useState<Moment[]>([]);

    useEffect(() => {
        let alive = true;
        loadMoments().then((data) => {
            if (alive) setMoments(data);
        });
        return () => {
            alive = false;
        };
    }, []);

    return moments;
}
