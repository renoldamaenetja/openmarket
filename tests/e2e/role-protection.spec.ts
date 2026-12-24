import {test,expect} from "@playwright/test";

test("supplier dashboard requires authentication",async({page})=>{await page.goto("/supplier/dashboard");await expect(page).toHaveURL(/login/)});
test("supplier product API rejects anonymous submissions",async({request})=>{const response=await request.post("/api/supplier/products",{data:{title:"Test",category:"Accessories",basePrice:10,stock:1}});expect(response.status()).toBe(401)});
test("supplier LASTCALL API rejects anonymous submissions",async({request})=>{const response=await request.post("/api/supplier/lastcall",{data:{title:"Test",startsAt:"2030-01-01T10:00:00Z",endsAt:"2030-01-01T11:00:00Z",price:10,capacity:1}});expect(response.status()).toBe(401)});
test("customer orders require authentication",async({page})=>{await page.goto("/orders");await expect(page).toHaveURL(/login/)});
test("admin remains protected",async({page})=>{await page.goto("/admin");await expect(page).toHaveURL(/login|\/$/)});
