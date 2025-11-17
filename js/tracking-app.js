
const { createApp, ref, reactive, computed, watch } = Vue;

const app = createApp({
    setup() {
        const tracking = reactive(JSON.parse(localStorage.getItem('sitta-ut-tracking')) || dataBahanAjar.tracking);
        const stok = reactive(JSON.parse(localStorage.getItem('sitta-ut-stok')) || dataBahanAjar.stok);
        const paketList = ref(dataBahanAjar.paket);
        const pengirimanList = ref(dataBahanAjar.pengirimanList);

        const newDO = reactive({
            nim: '',
            nama: '',
            paket: '',
            total: 0,
            tanggalKirim: new Date().toISOString().substr(0, 10),
            ekspedisi: ''
        });

        const selectedPaket = ref('');
        const isDetailsModalOpen = ref(false);
        const selectedDO = reactive({});

        watch(tracking, (newTracking) => {
            localStorage.setItem('sitta-ut-tracking', JSON.stringify(newTracking));
        }, { deep: true });

        const nextDONumber = computed(() => {
            const year = new Date().getFullYear();
            const doNumbers = Object.keys(tracking)
                .filter(key => key.startsWith(`DO${year}`))
                .map(key => parseInt(key.split('-')[1]));

            const nextNumber = doNumbers.length > 0 ? Math.max(...doNumbers) + 1 : 1;
            return `DO${year}-${nextNumber.toString().padStart(4, '0')}`;
        });

        const paketDetails = computed(() => {
            if (selectedPaket.value) {
                return paketList.value.find(p => p.kode === selectedPaket.value);
            }
            return null;
        });

        watch(selectedPaket, (newPaketKode) => {
            const paket = paketList.value.find(p => p.kode === newPaketKode);
            if (paket) {
                newDO.paket = paket.kode;
                newDO.total = paket.harga;
            }
        });

        const getItemName = (kode) => {
            const item = stok.find(s => s.kode === kode);
            return item ? item.judul : 'Unknown Item';
        };

        const formatCurrency = (value) => {
            return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);
        };

        const addDO = () => {
            if (!newDO.nim || !newDO.nama || !selectedPaket.value || !newDO.tanggalKirim || !newDO.ekspedisi) {
                Swal.fire('Error', 'Semua kolom wajib diisi!', 'error');
                return;
            }

            const doNumber = nextDONumber.value;
            tracking[doNumber] = {
                ...newDO,
                status: "Penerimaan di Loket",
                perjalanan: [
                    { waktu: new Date().toLocaleString(), keterangan: "Penerimaan di Loket" }
                ]
            };

            Swal.fire('Sukses', `Delivery Order ${doNumber} berhasil ditambahkan!`, 'success');

            // Reset form
            Object.assign(newDO, {
                nim: '',
                nama: '',
                paket: '',
                total: 0,
                tanggalKirim: new Date().toISOString().substr(0, 10),
                ekspedisi: ''
            });
            selectedPaket.value = '';
        };

        const openDetailsModal = (doItem) => {
            Object.assign(selectedDO, doItem);
            selectedDO.doNumber = Object.keys(tracking).find(key => tracking[key] === doItem);
            isDetailsModalOpen.value = true;
        };

        const closeDetailsModal = () => {
            isDetailsModalOpen.value = false;
        };

        return {
            tracking,
            paketList,
            pengirimanList,
            newDO,
            selectedPaket,
            isDetailsModalOpen,
            selectedDO,
            nextDONumber,
            paketDetails,
            getItemName,
            formatCurrency,
            addDO,
            openDetailsModal,
            closeDetailsModal
        };
    }
});

app.mount('#trackingApp');
