const apiUrl =
  "https://pms-integrate.sunwayproperty.com/api/web-lenang/triggers/new/invoke?api-version=2022-05-01&sp=%2Ftriggers%2Fnew%2Frun&sv=1.0&sig=4P2uOiogp2YNNm4gRzWHQLir5ftGaH9RQr9MW_SAfzA";

function buildingClicked(type) {
  if(type=='a') {
    showFloorPlan('typea', 'typea-btn');
  }
  if(type=='sky') {
    showFloorPlan('sky', 'sky-btn');
  }
  if(type=='lp') {
    showFloorPlan('loftplus', 'loftplus-btn');
  }
  $("html, body").animate(
    {
      scrollTop: $("#floor-plan").offset().top,
    },
    600
  );
}

function goTo(item) {
  $("html, body").animate(
    {
      scrollTop: $("#" + item).offset().top,
    },
    600
  );
}

function imageClicked(item) {
  let clickedImg = $(item).find(".slider1-img").attr("src");
  let clickedImgDesc = $(item).find(".slider1-img-desc").attr("src");
  $("#slider-popup-wrapper").css("display", "flex");
  $("#slider-popup-wrapper .popup-image img").attr("src", clickedImg);
  $("#slider-popup-wrapper .popup-img-desc img").attr("src", clickedImgDesc);
  disableScroll();
}

function closePopup() {
  $("#slider-popup-wrapper").css("display", "none");
  enableScroll();
}
function closeRegisterPopup() {
  $("#register-popup-wrapper").css("display", "none");
  location.reload();
}

function showFloorPlan(id, btn) {
  $(".floor-plan-desc").css("display", "none");
  $("#" + id).css("display", "flex");
  $(".floor-plan-label").removeClass("active");
  $("#" + btn).addClass("active");
}

function changeLayoutLP(lp) {
  if (lp == 1) {
    $("#fp-type-lp-no").html("1");
    $("#fp-type-lp-room").html("1 Bathroom");
    $("#fp-type-lp-img").attr("src", "assets/img/layout-lp1.png");

    $("#lp2").removeClass("active");
    $("#lp1").addClass("active");
  }
  if (lp == 2) {
    $("#fp-type-lp-no").html("2");
    $("#fp-type-lp-room").html("2 Bathrooms");
    $("#fp-type-lp-img").attr("src", "assets/img/layout-lp2.png");

    $("#lp1").removeClass("active");
    $("#lp2").addClass("active");
  }
}

function changeLayoutSB(sb) {
  if (sb == 1) {
    $("#fp-type-sb-no").html("1");
    $("#fp-type-sb-room").html("5 Bedrooms");
    $("#fp-type-sb-area").html("1,585");
    $("#fp-type-sb-img").attr("src", "assets/img/layout-sb1.png");

    $("#sb2").removeClass("active");
    $("#sb1").addClass("active");
  }
  if (sb == 2) {
    $("#fp-type-sb-no").html("2");
    $("#fp-type-sb-room").html("5+1 Bedrooms");
    $("#fp-type-sb-area").html("1,876");
    $("#fp-type-sb-img").attr("src", "assets/img/layout-sb2.png");

    $("#sb1").removeClass("active");
    $("#sb2").addClass("active");
  }
}

function initSwiper() {
  const swiper = new Swiper(".swiper", {
    direction: "horizontal",
    loop: false,
    pagination: {
      el: ".swiper-pagination",
    },
    navigation: {
      nextEl: "#slider-right",
      prevEl: "#slider-left",
    },
    on: {
      slideChange: function () {
        if (this.realIndex === 0) {
          // $("#slider-right img").attr(
          //   "src",
          //   "assets/img/next-img-ic-active.svg"
          // );
          $("#slider-left img").attr("src", "assets/img/prev-img-ic.svg");
        } else if (this.realIndex === 3) {
          $("#slider-right img").attr("src", "assets/img/next-img-ic.svg");
          // $("#slider-left img").attr(
          //   "src",
          //   "assets/img/prev-img-ic-active.svg"
          // );
        } else {
          // $("#slider-right img").attr(
          //   "src",
          //   "assets/img/next-img-ic-active.svg"
          // );
          // $("#slider-left img").attr(
          //   "src",
          //   "assets/img/prev-img-ic-active.svg"
          // );
        }
      },
    },
  });

  // $("#slider-right img").attr("src", "assets/img/next-img-ic-active.svg");
}

function disableScroll() {
  $("body").css("overflow", "hidden");
}
function enableScroll() {
  $("body").css("overflow", "auto");
}

function expandLocation(item) {
  const $item = $("#" + item);
  const $button = $("#" + item + "-btn");
  const isCollapsed = $item.height() === 0;

  $(".location-item-desc-wrapper").css({ height: 0, opacity: 0 });
  $(".location-item-expand").css("display", "block");

  if (isCollapsed) {
    $item.css({
      height: $item.get(0).scrollHeight,
      opacity: 1,
    });
    $button.css("display", "none");
  } else {
    $item.css({
      height: 0,
      opacity: 0,
    });
    $button.css("display", "block");
  }
}

function initYear() {
  $("#year").html(new Date().getFullYear());
}

function initImageSlideshow(selector, intervalMs) {
  const images = Array.from(document.querySelectorAll(`${selector} .slideshow-image`));

  if (images.length < 2) {
    return;
  }

  let activeIndex = images.findIndex((image) => image.classList.contains("is-active"));
  if (activeIndex < 0) {
    activeIndex = 0;
    images[0].classList.add("is-active");
  }

  window.setInterval(() => {
    images[activeIndex].classList.remove("is-active");
    activeIndex = (activeIndex + 1) % images.length;
    images[activeIndex].classList.add("is-active");
  }, intervalMs);
}

function initHeroSlideshow() {
  const heroMediaPairs = [
    {
      video: document.getElementById("hero-video-desktop"),
      image: document.getElementById("hero-image-desktop"),
    },
    {
      video: document.getElementById("hero-video-mobile"),
      image: document.getElementById("hero-image-mobile"),
    },
  ];

  heroMediaPairs.forEach(({ video, image }) => {
    if (!video || !image) {
      return;
    }

    let imageTimer = null;
    video.loop = false;

    const playVideo = () => {
      video.play().catch(() => {});
    };

    const resetToVideo = () => {
      clearTimeout(imageTimer);
      video.currentTime = 0;
      playVideo();
      requestAnimationFrame(() => {
        video.classList.remove("hero-video-hidden");
        image.classList.remove("hero-slide-active");
      });
    };

    video.addEventListener("ended", () => {
      if (window.getComputedStyle(video).display === "none") {
        return;
      }

      video.classList.add("hero-video-hidden");
      image.classList.add("hero-slide-active");

      clearTimeout(imageTimer);
      imageTimer = window.setTimeout(resetToVideo, 10000);
    });

    window.addEventListener("resize", () => {
      if (window.getComputedStyle(video).display === "none") {
        clearTimeout(imageTimer);
        image.classList.remove("hero-slide-active");
        video.classList.remove("hero-video-hidden");
        video.currentTime = 0;
        return;
      }

      if (video.paused) {
        video.currentTime = 0;
        playVideo();
      }
    });

    image.classList.remove("hero-slide-active");
    video.classList.remove("hero-video-hidden");
    playVideo();
  });
}

function isValidPhoneNumber(number) {
  return /^[1][0-9]{5,14}$/.test(number);
}

function getUTMParams() {
  const params = new URLSearchParams(window.location.search);

  const utmData = {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_term: null,
    utm_content: null,
  };

  for (const key in utmData) {
    if (params.has(key)) {
      utmData[key] = params.get(key);
    }
  }

  return utmData;
}

$(document).ready(function () {
  if (/iPhone/i.test(navigator.userAgent)) {
    $("body").addClass("iphone");
  }
  initSwiper();
  initHeroSlideshow();
  initImageSlideshow("#gallery-slideshow", 5000);
  showFloorPlan("typea", "typea-btn");
  initYear();

  $('input[name="subscriber-number"]').on("input", function () {
    this.value = this.value.replace(/[^0-9]/g, "");
  });

  $("#interest-form").on("submit", function (e) {
    gtag_report_conversion();
    e.preventDefault();

    $("#submit-register").prop("disabled", true);

    const countryCode = $("#country-code").val();
    const subscriber = $("#subscriber-number").val().trim();

    if (!isValidPhoneNumber(subscriber)) {
      alert("Phone number must start with '1' and contain only digits.");

      $("#submit-register").prop("disabled", false);
      return;
    }

    var recaptchaResponse = grecaptcha.getResponse();
    if (!recaptchaResponse) {
      alert("Please verify that you are not a robot.");

      $("#submit-register").prop("disabled", false);
      return;
    }

    const recaptchaVerificationUrl = "/api/verifyRecaptcha";
    $.ajax({
      url: recaptchaVerificationUrl,
      type: "POST",
      contentType: "application/json",
      data: JSON.stringify({
        recaptchaToken: recaptchaResponse,
      }),
      success: function (recaptchaResult) {
        if (!recaptchaResult.success) {
          console.error("reCAPTCHA verification failed:", recaptchaResult);
          alert(
            `reCAPTCHA verification failed: ${
              recaptchaResult.error || "Unknown error"
            }. Please try again.`
          );

          $("#submit-register").prop("disabled", false);
          return;
        }

        const fullPhone = countryCode + subscriber;
        const formData = {
          name: $('input[name="name"]').val(),
          mobile: fullPhone,
          email: $('input[name="email"]').val(),
          notes: $('textarea[name="message"]').val(),
          phase_integration_id: "1773",
          source_integration_id: "7001",
          campaign_integration_id: "",
        };

        const payload = {
          ...formData,
          ...getUTMParams(),
        };

        $.ajax({
          url: apiUrl,
          method: "POST",
          contentType: "application/json",
          data: JSON.stringify(payload),
          success: function (response) {
            $("#register-popup-wrapper").css("display", "flex");

            $("#submit-register").prop("disabled", false);
          },
          error: function (err) {
            alert("Submission failed. Please try again.");
            console.error(err);

            $("#submit-register").prop("disabled", false);
          },
        });
      },
      error: function (xhr, status, error) {
        console.error("reCAPTCHA verification HTTP error:", {
          status: xhr.status,
          statusText: xhr.statusText,
        });
        alert(`reCAPTCHA verification failed: ${xhr.status} ${xhr.statusText}`);

        $("#submit-register").prop("disabled", false);
        return;
      },
    });
  });
  $(window).on("scroll", function () {
    if ($(window).scrollTop() > 0) {
      $("#top-menu").addClass("scrolled");
    } else {
      $("#top-menu").removeClass("scrolled");
    }
  });
});
