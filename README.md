# AuctionSystem - Real-Time Bidding Platform

A real-time auction system built with **.NET 8 Minimal API** and **Angular 17**, focusing on clean architecture, concurrency handling, and live updates.

## 🚀 Key Features
* **Real-Time Updates:** Powered by **SignalR** for instant price updates and auction status changes across all clients.
* **Background Worker:** A dedicated `BackgroundService` that monitors auction end times and closes them automatically.
* **Concurrency Management:** Robust handling of simultaneous bids using C# `lock` mechanism to prevent race conditions.
* **Data Persistence:** Automated JSON-based storage to ensure data remains consistent after server restarts.

## 🏗️ Architecture
The project follows **Clean Architecture** principles to ensure separation of concerns:

- **API Layer:** Minimal API in `Program.cs` for lightweight routing.
- **Business Logic:** Encapsulated in `AuctionService` behind the `IAuctionService` interface.
- **Data Access:** Handled via JSON serialization in a dedicated data folder.
- **Dependency Injection:** Services are registered with appropriate lifetimes (`AddSingleton`) to maintain a single source of truth.

## 💻 Tech Stack
- **Backend:** ASP.NET Core 8, SignalR, C#.
- **Frontend:** Angular 17, RxJS (BehaviorSubject), Bootstrap.
- **Storage:** JSON File System.

## 🧠 Concurrency Handling (The Challenge)
To handle multiple users bidding at the exact same millisecond, I implemented a **Thread-Safe** mechanism:
1. Every bid request enters a `lock` block.
2. The system fetches the latest price and validates it against the new bid.
3. The update and file save are performed atomically before the next request is processed.
This ensures that a lower bid can never overwrite a higher one.

## 🛠️ How to Run

### Backend
1. Navigate to `/AuctionSystem`.
2. Run `dotnet run`.
3. Server listens on `http://localhost:5000`.

### Frontend
1. Navigate to `/AuctionFrontend`.
2. Run `npm install` and `ng serve`.
3. Open `http://localhost:4200` in your browser.

---
*Developed as a Full-Stack Technical Challenge.*

שמירת נתונים:
1-החלטתי לשמור את הנתונים בקובץ JSON כיון זה שומר את הנתונים אך לא תהליך רחב וארוך של התחברות למסד נתונים 
2-השתמשתי בMINIMAL API כיון שזהו פרויקט יחסית לא כבד וMINIMAL API זה חדשני ונוח לפרויקטים מצומצמים
השתדלתי לכתוב בצורה טובה את הDOTNET אך חשבתי שכיון שזהו פרויקט לא גדול אז יותר לענין לצמצם חלק מהדברים כיון 
שראיתי את זה כקצת מוגזם לכתוב כל כמה שורות קוד בעמוד אחר
3- לגבי האתגר:
בעצם באים נתונים באותו רגע וצריך לקבל את הגבוה מבינהם 
אני עקפתי את האתגר בצורה מחוכמת  ופשוט עשיתי תור
כלומר כל  העלהה שנכנסת מתבצעת בצורה של תור אחד אחרי השני
מה שכן- עכשיו אני חושבת על כך שנגיד יש שניה אחת לפני שזמן הסיום נגמר- אז באמת צריך שאחד מהם יכנס והסכום הגבוה מבינהם!
תור לא רעיון  טוב לכל המצבים
4- INTERFACES- על מנת לצמצם תלויות השתמשתי בINTERFACE 
5- יש בעיה בפרויקט שלי כיון שהעדפתי לעקוף את הבעיה שכל אחד יכול לנקוב באיזה מחיר שהוא רוצה ואז להכניס מחיר יותר נמוך
או מחיר שגדול ב 0.1  אז פשוט עשיתי שאפשר לעלות ב 50 שח (מחיר קבוע) אומנם זה מגביל והרבה פחות דינאמי אך מונע הרבה בעיות
6-לאחר סיום זמן המכירה הפעלתי את הכפתור להיות לא פעיל ועל מנת שלא יוכלו לשנות את זה ב
F12 
מנעתי את האופציה גם בצד שרת
7- על מנת לתת מזהה למשתמש הנוכחי אז הגרלתי בשבילו מספר ושמרתי את זה בקובץ JSON כך שגם כאשר מרעננים את  הדף שם המשתמש המוגרל נותר.

איך בניתי את הפרויקט:
מהגדול אל הקטן זאת אומרת קודם בניתי API בקטנה ואז  עברתי לangular 
הרצתי את  הswagger בדקתי  שהקריאות עובודות וכו'
עברתי לangular    שם בניתי קומפוננות בסיסיות ולאט לאט הרחבתי והתמקדתי בעוד תחומים
אפשר לומרשצורת עבודה זו טובה על מנת להגיש פרויקט 
אך על מנת לקבל תוצר מדויק ומושלם יש לעבוד צעד אחר צעד
9- בניתי קומפוננה לרשימה וקומפוננטה לפרטים 
-10 התגברתי על בעיה  בהרצת הswagger  לא הבנתי למה הוא לא רץ לכאורא הכל היה נכון
(גם הבינה אישרה) עד ששמתי לב שהפורט שהרצתי בו את הSWAGGER לא היה נכון
הבעיה נגרמה מכיון שהעתקתי מGEMINI  בלי להסתכל איזה פורט הוא נותן .... ב"ה זה רץ.
11- בתחילה כתבתי את INTERFACES בתוך הservice  עצמם בשביל הסדר הטוב הפרדתי אותם

