
/* NEXSTORE - PS4 Interface
   PS3 compatibility edition
   HEN + CFW
*/

(function ($) {
    "use strict";

    var current = 1;
    var index = 0;
    var tempoAcabou = false;
    var botaoPsClicado = false;
    var time = 0;
    var gamepadLoopActive = false;

    var requestFrame =
        window.requestAnimationFrame ||
        window.mozRequestAnimationFrame ||
        function (callback) {
            return window.setTimeout(callback, 130);
        };

    var focusable = [];

    function atualizarFocusable() {
        focusable = document.querySelectorAll(
            'a.href, a[href], [tabindex]:not([tabindex="-1"])'
        );
    }

    function elemento(id) {
        return document.getElementById(id);
    }

    function playAudio(nome) {
        try {
            var audio = new Audio("./assets/js/" + nome + ".mp3");
            audio.play();
        } catch (e) {}
    }

    function play_a() {
        playAudio("navigate");
    }

    function play_b() {
        playAudio("startup");
    }

    function play_c() {
        playAudio("shutdown");
    }

    function play_d() {
        playAudio("reward");
    }

    function focar(posicao) {
        if (!focusable || !focusable.length) {
            atualizarFocusable();
        }

        if (posicao >= 0 && posicao < focusable.length) {
            current = posicao;
            focusable[current].focus();
        }
    }

    function nextItem() {
        if (!focusable.length) return;

        current++;

        if (current >= focusable.length) {
            current = 0;
        }

        focar(current);
    }

    function prevItem() {
        if (!focusable.length) return;

        current--;

        if (current < 0) {
            current = focusable.length - 1;
        }

        focar(current);
    }

    function jump_first() {
        focar(0);
    }

    function jump_last() {
        focar(focusable.length - 1);
    }

    function upItem() {
        if (!focusable.length) return;

        var atual = focusable[current];
        if (!atual) return;

        var posicao = atual.offsetTop;
        var i = current - 1;

        while (i >= 0) {
            if (focusable[i].offsetTop < posicao) {
                focar(i);
                return;
            }
            i--;
        }

        focar(focusable.length - 1);
    }

    function downItem() {
        if (!focusable.length) return;

        var atual = focusable[current];
        if (!atual) return;

        var posicao = atual.offsetTop;
        var i = current + 1;

        while (i < focusable.length) {
            if (focusable[i].offsetTop > posicao) {
                focar(i);
                return;
            }
            i++;
        }

        focar(0);
    }

    function clickItem() {
        if (focusable[current]) {
            focusable[current].click();
        }
    }

    function hapticFeedback() {
        try {
            if (!navigator.getGamepads) return;

            var pads = navigator.getGamepads();
            var gp = pads && pads[0];

            if (gp && gp.vibrationActuator) {
                gp.vibrationActuator.playEffect("dual-rumble", {
                    startDelay: 0,
                    duration: 250,
                    weakMagnitude: 0.5,
                    strongMagnitude: 0.5
                });
            }
        } catch (e) {}
    }

    function shutdown() {
        play_c();

        setTimeout(function () {
            document.location.reload();
        }, 1420);
    }

    function unlock_page() {
        if (!tempoAcabou || botaoPsClicado) return;

        play_b();

        var resto = elemento("restoDaPagina");
        var imagem = elemento("imagem");
        var mensagem = elemento("mensagem");

        if (resto) resto.style.display = "block";
        if (imagem) imagem.style.display = "none";
        if (mensagem) mensagem.style.display = "none";

        botaoPsClicado = true;
    }

    function currentTime() {
        var clock = elemento("clock");

        if (clock) {
            var date = new Date();
            var hh = date.getHours();
            var mm = date.getMinutes();

            if (hh < 10) hh = "0" + hh;
            if (mm < 10) mm = "0" + mm;

            clock.innerHTML = hh + ":" + mm;
        }

        setTimeout(currentTime, 1000);
    }

    function showNotification() {
        var notification = document.createElement("div");
        notification.className = "notification-container";

        var iconContainer = document.createElement("div");
        iconContainer.className = "icon-container";

        var iconImg = document.createElement("img");
        iconImg.src = "./assets/img/icon.png";
        iconContainer.appendChild(iconImg);

        var content = document.createElement("div");
        content.className = "content-container";

        var title = document.createElement("h3");
        title.className = "notification-title";
        title.innerHTML = "Nexstore";

        var message = document.createElement("p");
        message.className = "notification-message";
        message.innerHTML = "Bem-vindo à Nexstore!";

        content.appendChild(title);
        content.appendChild(message);

        notification.appendChild(iconContainer);
        notification.appendChild(content);

        document.body.appendChild(notification);
        play_d();

        setTimeout(function () {
            notification.className += " slide-in";

            setTimeout(function () {
                notification.className =
                    notification.className.replace(" slide-in", "");

                notification.className += " slide-out";

                setTimeout(function () {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 8000);

            }, 3000);

        }, 100);
    }

    function timeout() {
        setTimeout(function () {
            var text = $("#textInfo");

            if (time === 0) {
                text.text("God of War Ragnarok now available");
                time++;
            } else if (time === 1) {
                text.text("The Last of Us Part II new update");
                time++;
            } else {
                text.text("Ghosts'n Goblins demo available now");
                time = 0;
            }

            text.addClass("animated slideInDown");

            setTimeout(function () {
                text.removeClass("animated slideInDown");
            }, 1000);

            timeout();

        }, 4000);
    }

    function configurarXboxCloud() {
        var titulos = document.querySelectorAll(".gameTitle");
        var i;

        for (i = 0; i < titulos.length; i++) {
            var titulo = titulos[i].innerHTML;

            if (titulo.indexOf("Xbox Cloud Gaming") !== -1) {
                var link = titulos[i].parentNode;

                if (link && link.parentNode &&
                    link.parentNode.tagName.toLowerCase() === "a") {
                    link = link.parentNode;
                }

                if (link) {
                    link.removeAttribute("onclick");

                    link.onclick = function (event) {
                        if (event && event.preventDefault) {
                            event.preventDefault();
                        }

                        alert(
                            "Para jogar, abra o GR33N v1.1.0 " +
                            "na coluna Network do XMB do PS3."
                        );

                        return false;
                    };
                }
            }
        }
    }

    function updateLoop() {
        if (!navigator.getGamepads) {
            gamepadLoopActive = false;
            return;
        }

        var pads = navigator.getGamepads();
        var gp = pads && pads[0];

        if (!gp) {
            gamepadLoopActive = false;
            return;
        }

        if (gp.buttons[0] && gp.buttons[0].pressed) {
            clickItem();
        } else if (
            (gp.buttons[14] && gp.buttons[14].pressed) ||
            gp.axes[0] < -0.5
        ) {
            prevItem();
            play_a();
        } else if (
            (gp.buttons[15] && gp.buttons[15].pressed) ||
            gp.axes[0] > 0.5
        ) {
            nextItem();
            play_a();
        } else if (
            (gp.buttons[13] && gp.buttons[13].pressed) ||
            gp.axes[1] > 0.5
        ) {
            downItem();
            play_a();
        } else if (
            (gp.buttons[12] && gp.buttons[12].pressed) ||
            gp.axes[1] < -0.5
        ) {
            upItem();
            play_a();
        } else if (
            gp.buttons[16] &&
            gp.buttons[16].pressed &&
            tempoAcabou &&
            !botaoPsClicado
        ) {
            unlock_page();
        } else if (
            (gp.buttons[9] && gp.buttons[9].pressed) ||
            (gp.buttons[8] && gp.buttons[8].pressed)
        ) {
            hapticFeedback();
        } else if (gp.buttons[5] && gp.buttons[5].pressed) {
            jump_last();
            play_a();
        } else if (gp.buttons[4] && gp.buttons[4].pressed) {
            jump_first();
            play_a();
        }

        requestFrame(updateLoop);
    }

    function iniciarGamepad() {
        if (gamepadLoopActive) return;

        gamepadLoopActive = true;
        updateLoop();
    }

    $(document).ready(function () {
        $(".gameText").hide();
        $(".gameTitle").hide();
        $("#store").hide();

        currentTime();
        timeout();

        atualizarFocusable();
        configurarXboxCloud();

        setTimeout(function () {
            tempoAcabou = true;

            var mensagem = elemento("mensagem");
            if (mensagem) mensagem.style.display = "block";

        }, 15000);

        window.addEventListener("gamepadconnected", function () {
            iniciarGamepad();
        });

        var vibration = elemento("vibration");

        if (vibration) {
            vibration.addEventListener("click", hapticFeedback);
        }

        var shutdownButton = elemento("shutdown");

        if (shutdownButton) {
            shutdownButton.addEventListener("click", function () {
                shutdown();
                hapticFeedback();
            });
        }

        var plusButton = elemento("plus");

        if (plusButton) {
            plusButton.addEventListener("click", showNotification);
        }

        document.addEventListener("keydown", function (event) {
            var key = event.key || event.keyCode;

            if (key === "ArrowUp" || key === 38 || key === "w") {
                upItem();
                play_a();
            } else if (
                key === "ArrowDown" || key === 40 || key === "s"
            ) {
                downItem();
                play_a();
            } else if (
                key === "ArrowLeft" || key === 37 || key === "a"
            ) {
                prevItem();
                play_a();
            } else if (
                key === "ArrowRight" || key === 39 || key === "d"
            ) {
                nextItem();
                play_a();
            } else if (
                key === "Enter" || key === 13 ||
                key === " " || key === 32
            ) {
                clickItem();
                unlock_page();
            }
        });

        $(window).scroll(function () {
            if ($(this).scrollTop() > 10) {
                $("header").css(
                    "background-color",
                    "rgba(34,123,165,.8)"
                );
            } else {
                $("header").css(
                    "background-color",
                    "rgba(255,255,255,0)"
                );
            }
        });

        $(".squareGame").hover(
            function () {
                $(this).find(".gameText").show();
                $(this).find(".gameTitle").show();
                $(this).find("#store").show();
                $(this).find(".imgGame").css("opacity", "1");
            },
            function () {
                $(this).find(".gameText").hide();
                $(this).find(".gameTitle").hide();
                $(this).find("#store").hide();
                $(this).find(".imgGame").css("opacity", "1");
            }
        );

        var games = elemento("games");

        if (games) {
            games.addEventListener("focusin", function (event) {
                var target = event.target;

                if (target.className.indexOf("imgGame") !== -1) {
                    if (target.nextElementSibling) {
                        target.nextElementSibling.style.display = "block";
                    }

                    if (target.nextElementSibling &&
                        target.nextElementSibling.nextElementSibling) {
                        target.nextElementSibling.nextElementSibling.style.display = "block";
                    }
                }
            });

            games.addEventListener("focusout", function (event) {
                var target = event.target;

                if (target.className.indexOf("imgGame") !== -1) {
                    if (target.nextElementSibling) {
                        target.nextElementSibling.style.display = "none";
                    }

                    if (target.nextElementSibling &&
                        target.nextElementSibling.nextElementSibling) {
                        target.nextElementSibling.nextElementSibling.style.display = "none";
                    }
                }
            });
        }
    });

})(jQuery);
