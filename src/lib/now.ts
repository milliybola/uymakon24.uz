import { connection } from "next/server";

/** So‘rov vaqti. connection() renderni so‘rov vaqtiga suradi, shuning uchun prerenderda chaqirilmaydi. */
export async function requestTime() {
  await connection();
  return Date.now();
}
