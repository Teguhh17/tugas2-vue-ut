const app = Vue.createApp({
    data() {
        return {
            upbjjList: ["Jakarta", "Surabaya", "Makassar", "Padang", "Denpasar"],
            kategoriList: ["MK Wajib", "MK Pilihan", "Praktikum", "Problem-Based"],

            // ✅ HARUS AMBIL ARRAY STOK SAJA
            bahanAjar: dataBahanAjar.stok,

            filter: {
                upbjj: "",
                kategori: "",
                lowStockOnly: false,
                emptyOnly: false
            },

            sortBy: "",

            formBaru: {
                kode: "",
                judul: "",
                kategori: "",
                upbjj: "",
                lokasiRak: "",
                harga: "",
                qty: "",
                safety: "",
                catatanHTML: ""
            },

            editMode: false,
            editData: {}
        };
    },

    computed: {
        filteredData() {
            let result = this.bahanAjar;

            if (this.filter.upbjj) {
                result = result.filter(item => item.upbjj === this.filter.upbjj);
            }
            if (this.filter.kategori) {
                result = result.filter(item => item.kategori === this.filter.kategori);
            }
            if (this.filter.lowStockOnly) {
                result = result.filter(item => item.qty < item.safety && item.qty > 0);
            }
            if (this.filter.emptyOnly) {
                result = result.filter(item => item.qty === 0);
            }

            if (this.sortBy === "judul") {
                result = [...result].sort((a, b) => a.judul.localeCompare(b.judul));
            }
            if (this.sortBy === "qty") {
                result = [...result].sort((a, b) => a.qty - b.qty);
            }
            if (this.sortBy === "harga") {
                result = [...result].sort((a, b) => a.harga - b.harga);
            }

            return result;
        }
    },

    methods: {
        resetFilter() {
            this.filter = {
                upbjj: "",
                kategori: "",
                lowStockOnly: false,
                emptyOnly: false
            };
            this.sortBy = "";
        },

        tambahData() {
            if (
                !this.formBaru.kode ||
                !this.formBaru.judul ||
                !this.formBaru.kategori ||
                !this.formBaru.upbjj ||
                !this.formBaru.lokasiRak ||
                this.formBaru.harga === "" ||
                this.formBaru.qty === "" ||
                this.formBaru.safety === ""
            ) {
                alert("Semua field wajib diisi!");
                return;
            }

            if (
                this.formBaru.harga < 0 ||
                this.formBaru.qty < 0 ||
                this.formBaru.safety < 0
            ) {
                alert("Harga, Qty, Safety tidak boleh negatif!");
                return;
            }

            const kodeAda = this.bahanAjar.some(item => item.kode === this.formBaru.kode);
            if (kodeAda) {
                alert("Kode sudah dipakai. Gunakan kode lain!");
                return;
            }

            const dataBaru = { ...this.formBaru };
            this.bahanAjar.push(dataBaru);

            alert("Data berhasil ditambahkan!");

            this.formBaru = {
                kode: "",
                judul: "",
                kategori: "",
                upbjj: "",
                lokasiRak: "",
                harga: "",
                qty: "",
                safety: "",
                catatanHTML: ""
            };
        },

        mulaiEdit(item) {
            this.editMode = true;
            this.editData = { ...item };
        },

        simpanEdit() {
            const index = this.bahanAjar.findIndex(b => b.kode === this.editData.kode);
            if (index !== -1) {
                this.bahanAjar[index] = { ...this.editData };
            }
            this.editMode = false;
            this.editData = {};
            alert("Data berhasil diupdate!");
        },

        batalEdit() {
            this.editMode = false;
            this.editData = {};
        }
    },

    watch: {
        "filter.upbjj"(baru) {
            this.filter.kategori = "";
        },

        "formBaru.kode"(value) {
            if (!value) return;
            const ada = this.bahanAjar.some(item => item.kode === value);
            if (ada) {
                alert("Kode sudah dipakai. Gunakan kode lain.");
            }
        }
    }
}).mount("#stokApp");
