# Reglas de Seguridad Requeridas

## 1. Firestore Database Rules
Copia y pega esto en **Firestore Database > Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /productos/{document=**} {
      // Todo el mundo puede ver (Catálogo)
      allow read: if true;
      // Solo usuarios logueados pueden crear/editar/borrar
      allow write: if request.auth != null;
    }
  }
}
```

## 2. Storage Rules
Copia y pega esto en **Storage > Rules**:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      // Todo el mundo puede ver las imágenes
      allow read: if true;
      // Solo usuarios logueados pueden subir archivos
      allow write: if request.auth != null;
    }
  }
}
```
