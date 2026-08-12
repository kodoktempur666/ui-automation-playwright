const { test, expect } = require("@playwright/test");
const { HomePage } = require("../pages/HomePage");
const { LoginPage } = require("../pages/LoginPage");
const { ReportPage } = require("../pages/ReportPage");
const { SearchPage } = require("../pages/SearchPage");

const REPORT_TITLE = "Jalan Umum Rusak dan Banyak Lubang";
const REPORT_CONTENT = `Saya ingin melaporkan kondisi jalan umum yang mengalami kerusakan cukup parah dan terdapat banyak lubang di sepanjang jalan. Kondisi tersebut cukup mengganggu pengguna jalan, terutama pengendara sepeda motor dan kendaraan lainnya, serta berpotensi menyebabkan kecelakaan.

Mohon pihak terkait dapat segera melakukan pemeriksaan dan perbaikan terhadap jalan tersebut agar dapat digunakan dengan aman dan nyaman oleh masyarakat.

Terima kasih atas perhatian dan tindak lanjutnya.`;

test.describe("SP4N-LAPOR! versi 3.5 - core user flows", () => {
  test("navigasi beranda membuka Tentang LAPOR! dan Statistik", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openVersion35();
    await homePage.expectLoaded();

    await homePage.goToAbout();
    await expect(page).toHaveURL(/\/tentang\/?$/);
    await expect(
      page.getByRole("heading", { name: /Apa Itu LAPOR!/i }),
    ).toBeVisible();

    await homePage.openVersion35();
    await homePage.goToStatistics();
    await expect(page).toHaveURL(/\/statistik\/sumber-laporan\/?$/);
    await expect(page.getByText(/Data Terakhir Diperbarui:/i)).toBeVisible();
  });

  test("login pengguna Mikasa berhasil", async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.login();
    await expect(loginPage.loggedInUser).toBeVisible();
  });

  test("pencarian laporan berdasarkan instansi menampilkan rekap statistik", async ({
    page,
  }) => {
    const searchPage = new SearchPage(page);

    await searchPage.open();
    await searchPage.openAdvancedSearch();

    await searchPage.searchByInstitution("Kementerian Pekerjaan Umum");
  });

  test("pengaduan jalan rusak berhasil dikirim setelah login", async ({ page }) => {
    test.setTimeout(120_000);

    const loginPage = new LoginPage(page);
    const reportPage = new ReportPage(page);

    await loginPage.login();
    await reportPage.chooseComplaint();
    await reportPage.fillReport({
      title: REPORT_TITLE,
      content: REPORT_CONTENT,
      locationKeyword: "Purwokerto Kidul",
      institutionKeyword: "Kementerian Pekerjaan Umum",
      categoryKeyword: "Lainnya terkait Infrastruktur Jalan",
    });

    await expect(reportPage.complaintRadio).toBeChecked();
    await expect(reportPage.titleInput).toHaveValue(REPORT_TITLE);
    await expect(reportPage.contentInput).toHaveValue(REPORT_CONTENT);
    await expect(reportPage.incidentDateInput).not.toHaveValue("");
    await expect(reportPage.locationSelect).not.toHaveValue("");
    await expect(reportPage.institutionSelect).toHaveValue("9964");
    await expect(reportPage.categorySelect).not.toHaveValue("");

    await reportPage.submitAnonymously();

    await expect(page).toHaveURL(/\/laporan\/detil\/\d+\/?$/);
  });
});
