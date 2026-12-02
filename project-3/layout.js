// Used AI to help fit the whole 1440 x 900 composition together on every browser size
function fitStage() {
  const stage = document.getElementById("stage");

  if (!stage) {
    return;
  }

  const horizontalScale = window.innerWidth / 1440;
  const verticalScale = window.innerHeight / 900;
  const scale = Math.min(horizontalScale, verticalScale);

  stage.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
}

$(document).ready(function () {
  fitStage();

  $("#cover").click(function () {
    $("#cover").addClass("open");
    $("#stage").addClass("opened");
  });

  $(".card").click(function () {
    $(this).toggleClass("flip");
  });
});

window.addEventListener("resize", fitStage);
