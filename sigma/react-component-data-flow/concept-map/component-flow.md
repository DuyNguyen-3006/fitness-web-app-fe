# ActivityList data flow

`ActivityList xuất hiện` → `React render lần đầu` → `useEffect chạy` → `getActivities()` → `setActivities(...)` → `React render lại` → `activities.map(...)`
