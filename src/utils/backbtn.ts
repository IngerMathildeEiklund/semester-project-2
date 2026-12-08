const backBTN = document.getElementById("back-btn") as HTMLButtonElement;

if (backBTN) {
  backBTN.addEventListener("click", () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = `${import.meta.env.BASE_URL}`;
    }
  });
}
