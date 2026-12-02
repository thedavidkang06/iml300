$(document).ready(function(){

  $("#cover").click(function(){
    $("#cover").addClass("open");
    $("body").addClass("opened");
  });

  $(".card").click(function(){
    $(this).toggleClass("flip");
  });

});

