MSTREAM - YEREL PYTHON SUNUCUSU
================================

Bu paket MStream arayuzunu ve TMDB metadata API baglantisini yerel Python
sunucusuyla calistirir. Python 3 gerekir; ek Python paketi kurulumu gerekmez.
Film/video dosyalarini barindirmez. Video oynaticilari mevcut harici
iframe kaynaklarini kullanir.

WINDOWS
-------
start.bat dosyasina cift tiklayin. Tarayici otomatik acilir.

macOS / Linux
-------------
start.sh dosyasini calistirin. Gerekirse once terminalde:
chmod +x start.sh
./start.sh

TOKEN
-----
Ilk kullanimda .env.example dosyasini .env olarak kopyalayip iki token
satirina kendi TMDB Read Access Token degerinizi yazin. .env dosyasini
kimseyle paylasmayin ve GitHub'a yuklemeyin. Token aciga cikarsa TMDB hesap
ayarlarindan yenileyin.

Sunucu varsayilan olarak yalnizca bu bilgisayardan erisilebilir:
http://127.0.0.1:8765

Kurumsal ag politikalari dis ag erisimini engelliyorsa, bu sunucu engelleri
asmaz. TMDB ve harici oynaticilar icin ag erisimi gerekir.
