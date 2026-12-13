const caseTable = document.querySelector("#ae-cases");
const flightCondition = caseTable.querySelector("select");
function displayCondition() {
  const selected = Number(flightCondition.value);
  for (const row of caseTable.querySelectorAll("tr")) {
    for (let column = 1; column < row.cells.length; column++) {
      row.cells[column].hidden = column !== selected;
    }
  }
}
caseTable.querySelector("label").hidden = false;
flightCondition.addEventListener("change", displayCondition);
displayCondition();
